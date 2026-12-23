// Multa: quanto pago entro 5 giorni, entro 60 e dopo - Trend Lampo
// Importi del Codice della strada in vigore nel 2026 e confermati per il 2027 (testo su aci.gov.it; aumento bloccato dal Milleproroghe, Cdm 22/12/2026).
// Aumento evitato: +6,2% (calcolo ASAPS), arrotondato all'euro. Escluso per cellulare e posto disabili.
(function (root) {
  var V = [
    { id: 'v10', n: 'Velocità: fino a 10 km/h oltre il limite', min: 42, max: 173, notte: true, sosp: '', art: 'art. 142, comma 7' },
    { id: 'v40', n: 'Velocità: da 10 a 40 km/h oltre il limite', min: 173, max: 694, notte: true, sosp: '', art: 'art. 142, comma 8' },
    { id: 'v60', n: 'Velocità: da 40 a 60 km/h oltre il limite', min: 543, max: 2170, notte: true, sosp: 'da 1 a 3 mesi', art: 'art. 142, comma 9' },
    { id: 'v61', n: 'Velocità: più di 60 km/h oltre il limite', min: 845, max: 3382, notte: true, sosp: 'da 6 a 12 mesi', art: 'art. 142, comma 9-bis' },
    { id: 'sem', n: 'Semaforo rosso', min: 167, max: 665, notte: true, sosp: '', art: 'art. 146, comma 3' },
    { id: 'seg', n: 'Segnaletica non rispettata', min: 42, max: 173, notte: true, sosp: '', art: 'art. 146, comma 2' },
    { id: 'ztl', n: 'ZTL, area pedonale o corsia dei bus', min: 83, max: 332, notte: false, sosp: '', art: 'art. 7, comma 14' },
    { id: 'blu', n: 'Strisce blu senza pagare', min: 42, max: 173, notte: false, sosp: '', art: 'art. 7, comma 15', extra: 'Alla multa si aggiunge la tariffa della sosta non pagata.' },
    { id: 'sos', n: 'Divieto di sosta (auto, casi generali)', min: 42, max: 173, notte: false, sosp: '', art: 'art. 158, comma 6' },
    { id: 'dis', n: 'Sosta nel posto riservato ai disabili (auto)', min: 330, max: 990, notte: false, sosp: '', art: 'art. 158, comma 4-bis' },
    { id: 'cin', n: 'Cinture o seggiolino non usati', min: 83, max: 332, notte: false, sosp: '', art: 'art. 172, comma 10' },
    { id: 'cel', n: 'Cellulare alla guida (prima volta)', min: 250, max: 1000, notte: false, sosp: 'da 15 giorni a 2 mesi', art: 'art. 173, comma 3-bis' },
    { id: 'alt', n: 'Altra multa: scrivo io gli importi', min: 0, max: 0, notte: false, sosp: '', art: '' }
  ];
  function r2(x) { return Math.round((x + 1e-9) * 100) / 100; }
  function euro(x) {
    var s = r2(x).toFixed(2).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (s[1] === '00' ? s[0] : s[0] + ',' + s[1]) + ' €';
  }
  // min, max: importi di legge; notte: aumento di un terzo (art. 195, comma 2-bis);
  // sosp: vero se è prevista la sospensione della patente o la confisca (niente sconto, art. 202);
  // spese: spese di notifica e accertamento scritte sul verbale.
  function calcola(min, max, notte, sosp, spese) {
    var k = notte ? 4 / 3 : 1;
    spese = spese > 0 ? spese : 0;
    var base = r2(min * k);
    var out = { base: base, spese: r2(spese) };
    out.entro5 = sosp ? null : r2(r2(base * 0.7) + spese);
    out.entro60 = r2(base + spese);
    out.dopo60 = max > 0 ? r2(r2(max * k / 2) + spese) : null;
    out.risparmio = sosp ? 0 : r2(out.entro60 - out.entro5);
    return out;
  }
  function conAumento(v) { return v.id === 'alt' || v.id === 'cel' || v.id === 'dis' ? null : Math.round(v.min * 1.062); }
  function piuGiorni(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  // Feste nazionali: se l'ultimo giorno è domenica o festivo, la scadenza passa al primo giorno non festivo (art. 155 c.p.c.). Il sabato è feriale.
  function pasqua(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
  var FISSE = ['1-1', '6-1', '25-4', '1-5', '2-6', '15-8', '1-11', '8-12', '25-12', '26-12'];
  function festivo(d) {
    if (d.getDay() === 0) return true;
    if (FISSE.indexOf(d.getDate() + '-' + (d.getMonth() + 1)) >= 0) return true;
    var lun = piuGiorni(pasqua(d.getFullYear()), 1);
    return lun.getMonth() === d.getMonth() && lun.getDate() === d.getDate();
  }
  function feriale(d) { var x = d, sl = false; while (festivo(x)) { x = piuGiorni(x, 1); sl = true; } return { d: x, slitta: sl }; }
  function scadenze(d) { var a = feriale(piuGiorni(d, 5)), b = feriale(piuGiorni(d, 60)); return { g5: a.d, g60: b.d, s5: a.slitta, s60: b.slitta }; }
  root.TLMULTA = { V: V, calcola: calcola, scadenze: scadenze, euro: euro, conAumento: conAumento };

  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  var GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  function fmt(d) { return GIORNI[d.getDay()] + ' ' + d.getDate() + ' ' + MESI[d.getMonth()] + ' ' + d.getFullYear(); }
  function num(id) { var x = parseFloat(String($(id).value).replace(',', '.')); return isNaN(x) ? 0 : x; }
  var sel = $('viol');
  V.forEach(function (v) {
    var o = document.createElement('option'); o.value = v.id;
    o.textContent = v.id === 'alt' ? v.n : v.n + ' (' + v.min + ' €)';
    sel.appendChild(o);
  });
  function render() {
    var v = V.filter(function (x) { return x.id === sel.value; })[0];
    var alt = v.id === 'alt';
    $('f-alt').hidden = !alt;
    $('f-notte').hidden = alt || !v.notte;
    var min = alt ? num('amin') : v.min, max = alt ? num('amax') : v.max;
    var notte = !alt && v.notte && $('notte').checked;
    var sosp = alt ? $('asosp').checked : !!v.sosp;
    var spese = num('spese');
    if (!(min > 0)) { $('out').innerHTML = '<span class="hint">👆 Scrivi l\'importo della multa che leggi sul verbale.</span>'; $('res').innerHTML = ''; return; }
    if (alt && max > 0 && max < min) { $('out').innerHTML = '<span class="hint">L\'importo massimo non può essere più basso del minimo.</span>'; $('res').innerHTML = ''; return; }
    var c = calcola(min, max, notte, sosp, spese);
    var dt = null;
    if ($('data').value) { var p = $('data').value.split('-'); dt = scadenze(new Date(+p[0], +p[1] - 1, +p[2])); }
    var conSpese = c.spese > 0 ? ', spese comprese' : '';
    $('out').innerHTML = c.entro5 !== null
      ? '<div class="big">' + euro(c.entro5) + '</div><div class="sub">se paghi entro 5 giorni' + conSpese + '. Risparmi ' + euro(c.risparmio) + '.</div>'
      : '<div class="big">' + euro(c.entro60) + '</div><div class="sub">entro 60 giorni' + conSpese + '. Niente sconto del 30%: è prevista la sospensione della patente' + (v.sosp ? ' ' + v.sosp : ' o la confisca') + '.</div>';
    var rows = [];
    if (c.entro5 !== null) rows.push({ k: 'si', b: 'ENTRO 5 GIORNI', h: euro(c.entro5), d: 'Multa minima meno il 30%' + (notte ? ', già con l\'aumento di un terzo per la notte' : '') + (c.spese ? ', più ' + euro(c.spese) + ' di spese' : '') + '.' + (dt ? ' Ultimo giorno: <strong>' + fmt(dt.g5) + '</strong>' + (dt.s5 ? ' (il quinto giorno è festivo)' : '') + '.' : '') });
    else rows.push({ k: 'no', b: 'ENTRO 5 GIORNI', h: 'Niente sconto', d: 'Il 30% in meno non vale quando è prevista la sospensione della patente o la confisca del veicolo.' });
    rows.push({ k: 'forse', b: 'DAL 6° AL 60° GIORNO', h: euro(c.entro60), d: 'Multa minima' + (notte ? ' con l\'aumento di un terzo per la notte' : '') + (c.spese ? ', più ' + euro(c.spese) + ' di spese' : '') + '.' + (dt ? ' Ultimo giorno: <strong>' + fmt(dt.g60) + '</strong>' + (dt.s60 ? ' (il sessantesimo giorno è festivo)' : '') + '.' : '') });
    if (c.dopo60 !== null) rows.push({ k: 'no', b: 'DOPO 60 GIORNI', h: euro(c.dopo60), d: 'Metà dell\'importo massimo' + (c.spese ? ', più ' + euro(c.spese) + ' di spese' : '') + '. Se non paghi arriva la cartella, con altre spese e maggiorazioni.' });
    else rows.push({ k: 'no', b: 'DOPO 60 GIORNI', h: 'Metà del massimo', d: 'Si paga la metà dell\'importo massimo previsto per quella violazione, più le spese. Scrivi qui sopra il massimo per vedere la cifra.' });
    var au = conAumento(v);
    var evitato = au ? '<div class="r si"><div class="d"><strong>Niente aumento nel 2027.</strong> Con il rincaro del 6,2%, bloccato dal governo, il minimo sarebbe salito da ' + euro(v.min) + ' a circa ' + euro(au) + '.</div></div>' : '';
    $('res').innerHTML = rows.map(function (x) {
      return '<div class="r ' + x.k + '"><div class="h"><span class="badge">' + x.b + '</span>' + x.h + '</div><div class="d">' + x.d + '</div></div>';
    }).join('') + evitato + (v.extra ? '<div class="r forse"><div class="d">' + v.extra + '</div></div>' : '') +
      (!alt ? '<div class="r"><div class="d">Importi di legge: da ' + euro(v.min) + ' a ' + euro(v.max) + ' (' + v.art + ' del Codice della strada).</div></div>' : '');
  }
  ['viol', 'notte', 'spese', 'data', 'amin', 'amax', 'asosp'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/multa-quanto-pago.html', b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
