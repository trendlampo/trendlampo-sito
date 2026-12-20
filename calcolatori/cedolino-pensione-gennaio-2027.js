// Cedolino pensione gennaio 2027, voce per voce - Trend Lampo
(function (root) {
  var MIN26 = 611.85;          // trattamento minimo 2026 (Circ. INPS 153/2025)
  var R = 0.032;               // rivalutazione provvisoria 2027 (decreto 13/11/2026)
  var S2 = 50000;              // tetto secondo scaglione IRPEF in vigore (i 55.000 della Manovra non sono ancora legge)
  // Fasce art. 55 ddl Bilancio 2027 con l'emendamento del governo del 15/12/2026
  var FASCE_E = [[4, 1], [5, .90], [6, .60], [8, .47], [10, .37], [Infinity, .32]];

  // Regole in vigore (L. 388/2000 art. 69, per scaglioni): sono quelle che l'INPS usa sulla rata di gennaio
  function lordoGennaio(p) {
    var a = Math.min(p, 4 * MIN26)
          + Math.max(0, Math.min(p, 5 * MIN26) - 4 * MIN26) * .9
          + Math.max(0, p - 5 * MIN26) * .75;
    return p + a * R;
  }
  // Importo a regime se la Manovra passa cosi' (stessa formula del calcolatore "aumento pensione 2027")
  function lordoManovra(p) {
    var lo = 0, i;
    for (i = 0; i < FASCE_E.length; i++) {
      var hi = FASCE_E[i][0] * MIN26;
      if (p <= hi + 1e-9) break;
      lo = hi;
    }
    var n = p * (1 + R * FASCE_E[i][1]);
    if (i > 0) { var g = lo * (1 + R * FASCE_E[i - 1][1]); if (n < g) n = g; }
    return n;
  }
  function irpef(r) {
    var t = 0;
    [[0, 28000, .23], [28000, S2, .33], [S2, 1e12, .43]].forEach(function (s) {
      if (r > s[0]) t += (Math.min(r, s[1]) - s[0]) * s[2];
    });
    return t;
  }
  function detrazione(r) { // TUIR art. 13, comma 3
    var d = r <= 8500 ? 1955 : r <= 28000 ? 700 + 1255 * (28000 - r) / 19500 : r <= 50000 ? 700 * (50000 - r) / 22000 : 0;
    if (r > 25000 && r <= 29000) d += 50;
    return d;
  }
  function irpefAnno(m) { var r = m * 13; return Math.max(0, irpef(r) - detrazione(r)); }
  // IRPEF di una rata normale: le detrazioni stanno sulle 12 rate, la tredicesima e' tassata senza detrazioni
  function irpefMese(m) {
    var t13 = irpef(m * 13) - irpef(m * 12);
    return Math.max(0, (irpefAnno(m) - t13) / 12);
  }

  // o = { reg: % addizionale regionale, com: % addizionale comunale, cong: 'n' | 'c' | 'd', imp: euro del conguaglio }
  function calcola(p, o) {
    o = o || {};
    var reg = +o.reg || 0, com = +o.com || 0, imp = Math.max(0, +o.imp || 0);
    var alta = p > 4 * MIN26 + 1e-9;
    var l27 = lordoGennaio(p), lMan = alta ? lordoManovra(p) : l27;
    var ir26 = irpefMese(p), ir27 = irpefMese(l27);
    var r26 = p * 13, tassato = irpefAnno(p) > 0;           // niente IRPEF = niente addizionali (stima)
    var regRata = tassato ? r26 * reg / 100 / 11 : 0;       // saldo regionale 2026: 11 rate gen-nov
    var comSaldo = tassato ? r26 * com / 100 * .7 / 11 : 0; // saldo comunale 2026 (tolto l'acconto del 30%): 11 rate gen-nov
    var comAcc = tassato ? r26 * com / 100 * .3 / 9 : 0;    // acconto comunale 2027: 9 rate da marzo
    var base = l27 - ir27 - regRata - comSaldo;             // netto di gennaio prima del conguaglio
    var cg = 0, cgFeb = 0, rate = 0;
    if (o.cong === 'c') cg = imp;
    else if (o.cong === 'd' && imp > 0) {
      if (l27 * 13 <= 18000 && imp > 100) { rate = 11; cg = -imp / 11; }   // DL 78/2010 art. 38 c. 7
      else { var t = Math.min(imp, Math.max(0, base)); cg = -t; cgFeb = imp - t; }
    }
    var dic = p - ir26;                                     // rata di dicembre senza tredicesima: niente addizionali
    var nov = p - ir26 - regRata - comSaldo - comAcc;       // rata di novembre (stima: redditi 2025 simili al 2026)
    return { lordo26: p, lordo27: l27, aumLordo: l27 - p, lordoManovra: lMan, alta: alta,
             irpef: ir27, regRata: regRata, comSaldo: comSaldo, comAcc: comAcc, tassato: tassato,
             cong: cg, congFeb: cgFeb, rate: rate, base: base, netto: base + cg,
             dic: dic, nov: nov, diffDic: base - dic, diffNov: base - nov };
  }
  root.TLCed = { calcola: calcola, lordoGennaio: lordoGennaio, lordoManovra: lordoManovra, irpefMese: irpefMese, irpefAnno: irpefAnno };

  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  var inp = $('lordo'), out = $('out'), impEl = $('imp'), impBox = $('impbox');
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
  function scelta(n) { var r = document.querySelector('input[name=' + n + ']:checked'); return r ? r.value : ''; }
  function riga(nome, v, segno, nota) {
    return '<tr><td>' + nome + (nota ? '<small>' + nota + '</small>' : '') + '</td><td class="n ' + (segno < 0 ? 'meno' : segno > 0 ? 'piu' : '') + '">' +
      (segno < 0 ? '−' : segno > 0 ? '+' : '') + eur(Math.abs(v), 2) + ' €</td></tr>';
  }
  function render() {
    var cong = scelta('cong');
    impBox.hidden = cong === 'n';
    if (!inp.value.trim()) { out.innerHTML = '<span class="hint">👆 Scrivi la tua pensione lorda o tocca un esempio.</span>'; return; }
    var p = num(inp.value);
    if (!p || p < 100 || p > 30000) { out.innerHTML = '<span class="hint">Scrivi una cifra tra 100 e 30.000 euro lordi al mese.</span>'; return; }
    var imp = cong === 'n' ? 0 : (num(impEl.value) || 0);
    var c = calcola(p, { reg: $('reg').value, com: $('com').value, cong: cong, imp: imp });
    var poste = scelta('dove') === 'p';
    var h = '<div style="font-weight:700">A gennaio ti arrivano circa</div>' +
      '<div class="big">' + eur(c.netto, 0) + ' € <small>netti</small></div>' +
      '<div class="sub">📅 ' + (poste ? 'Lunedì 4 gennaio alle Poste' : 'Martedì 5 gennaio in banca') + '</div>' +
      '<table class="ced"><tbody>' +
      riga('Pensione lorda con l\'aumento', c.lordo27, 0, 'era ' + eur(c.lordo26, 2) + ' €: +' + eur(c.aumLordo, 2) + ' €') +
      riga('IRPEF del mese', c.irpef, -1) +
      riga('Addizionale regionale 2026', c.regRata, -1, c.regRata ? 'rata 1 di 11, fino a novembre' : '') +
      riga('Addizionale comunale 2026', c.comSaldo, -1, c.comSaldo ? 'saldo, rata 1 di 11' : '');
    if (cong === 'c' && imp > 0) h += riga('Conguaglio tasse 2026: rimborso', c.cong, 1, 'tutto a gennaio');
    if (cong === 'd' && imp > 0) h += riga('Conguaglio tasse 2026: trattenuta', -c.cong, -1,
      c.rate ? 'a rate: 1 di 11, fino a novembre' : (c.congFeb > 0 ? 'il resto, ' + eur(c.congFeb, 2) + ' €, a febbraio' : 'qui tutta a gennaio'));
    h += '<tr class="tot"><td>Netto di gennaio</td><td class="n">' + eur(c.netto, 2) + ' €</td></tr></tbody></table>';
    var note = [];
    if (!c.tassato) note.push('Sotto gli 8.500 € lordi l\'anno non paghi IRPEF né addizionali: l\'aumento ti arriva tutto.');
    else {
      var d = c.diffDic, n = c.diffNov;
      note.push('<b>Rispetto a dicembre</b> (senza la tredicesima): ' + (d >= 0 ? '+' : '−') + eur(Math.abs(d), 0) + ' €' +
        (d < 0 ? ', perché a dicembre le addizionali non c\'erano.' : '.') +
        ' <b>Rispetto a novembre</b>: circa ' + (n >= 0 ? '+' : '−') + eur(Math.abs(n), 0) + ' €.');
      if (c.comAcc > 0) note.push('Da marzo si aggiunge l\'acconto comunale 2027: circa ' + eur(c.comAcc, 2) + ' € al mese fino a novembre.');
    }
    if (cong !== 'n' && imp > 0) note.push('Senza il conguaglio il netto sarebbe ' + eur(c.base, 0) + ' €.');
    if (cong === 'd' && imp > 0 && !c.rate) note.push('L\'INPS recupera il debito tra gennaio e febbraio: qui lo mettiamo tutto su gennaio.');
    if (c.alta) note.push('Sopra i 2.447,40 € l\'INPS a gennaio paga l\'aumento con le regole di oggi. Se la Manovra passa così, a regime il lordo sarà ' +
      eur(c.lordoManovra, 2) + ' € (' + eur(c.lordo27 - c.lordoManovra, 2) + ' € in meno al mese) e la differenza verrà conguagliata dopo.');
    out.innerHTML = h + '<div class="note">' + note.join('<br>') + '</div>';
  }
  inp.addEventListener('input', render);
  impEl.addEventListener('input', render);
  $('reg').addEventListener('change', render);
  $('com').addEventListener('change', render);
  [].forEach.call(document.querySelectorAll('input[name=dove],input[name=cong]'), function (r) { r.addEventListener('change', render); });
  [].forEach.call(document.querySelectorAll('.quick button'), function (b) {
    b.addEventListener('click', function () { inp.value = eur(+b.dataset.v, b.dataset.v.indexOf('.') > 0 ? 2 : 0); render(); });
  });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/cedolino-pensione-gennaio-2027.html', b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
