/* Trend Lampo – Soldi a figli e nipoti: quanto puoi dare? (24/12/2026)
   Fonte: Agenzia delle Entrate, imposta di donazione, aliquote e franchigie (letta il 24/12/2026):
   coniuge e parenti in linea retta 4% oltre 1.000.000 euro a testa; fratelli e sorelle 6% oltre 100.000 euro a testa;
   altri parenti fino al 4° grado, affini in linea retta e in linea collaterale fino al 3° grado 6% su tutto; altre persone 8% su tutto;
   persona con disabilità grave: imposta solo oltre 1.500.000 euro. Contanti: vietato da 5.000 euro in su. */
(function (g) {
  var GR = {
    retta: { fr: 1000000, al: 4 },
    frat: { fr: 100000, al: 6 },
    par: { fr: 0, al: 6 },
    altri: { fr: 0, al: 8 }
  };
  var REL = [
    ['figlio', 'Figlio o figlia', 'retta', 'mio figlio'],
    ['nipnonno', 'Nipote (sono il nonno o la nonna)', 'retta', 'mio nipote'],
    ['coniuge', 'Moglie o marito', 'retta', 'mia moglie / mio marito'],
    ['genitore', 'Mamma o papà', 'retta', 'mia madre / mio padre'],
    ['fratello', 'Fratello o sorella', 'frat', 'mio fratello / mia sorella'],
    ['nipzio', 'Nipote (sono lo zio o la zia)', 'par', 'mio nipote'],
    ['cugino', 'Cugino o cugina', 'par', 'mio cugino'],
    ['affine', 'Genero, nuora, suoceri, cognati', 'par', 'un familiare'],
    ['convivente', 'Convivente (non sposati)', 'altri', 'la mia compagna / il mio compagno'],
    ['amico', 'Amico o altra persona', 'altri', 'un amico']
  ];
  function rel(id) { for (var i = 0; i < REL.length; i++) if (REL[i][0] === id) return REL[i]; return REL[REL.length - 1]; }
  function calcola(x) {
    // x: {rel, quanto, modo:'contanti'|'bonifico', tipo:'festa'|'grande'|'prestito', gia, dis:bool}
    var r = rel(x.rel), G = GR[r[2]], fr = x.dis ? 1500000 : G.fr, gia = x.gia || 0;
    var imponibile = x.tipo === 'grande' ? Math.max(0, Math.min(x.quanto, x.quanto + gia - fr)) : 0;
    return {
      gruppo: r[2], franchigia: fr, aliquota: G.al,
      contantiVietati: x.modo === 'contanti' && x.quanto >= 5000,
      imponibile: imponibile,
      tassa: Math.round(imponibile * G.al) / 100,
      resta: Math.max(0, fr - gia - (x.tipo === 'grande' ? x.quanto : 0)),
      notaio: x.tipo === 'grande'
    };
  }
  function causale(x, anno) {
    var a = rel(x.rel)[3];
    if (x.tipo === 'prestito') return 'Prestito a ' + a + ', da restituire';
    if (x.tipo === 'grande') return 'Donazione a ' + a;
    return 'Regalo a ' + a + ' - ' + anno;
  }
  function leggi(t) {
    t = String(t).replace(/[€\s]/g, '').replace(/,\d{0,2}$/, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(/\.\d{1,2}$/, '');
    return /^\d+$/.test(t) ? parseInt(t, 10) : null;
  }
  g.TLDono = { calcola: calcola, causale: causale, leggi: leggi, REL: REL };
  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  REL.forEach(function (r, i) { $('rel').add(new Option(r[1], r[0], i === 0, i === 0)); });
  function radio(n) { return (document.querySelector('input[name=' + n + ']:checked') || {}).value; }
  function scheda(c, b, t, d) { return '<div class="r ' + c + '"><div class="h"><span class="badge">' + b + '</span>' + t + '</div><div class="d">' + d + '</div></div>'; }
  function eur(n) { var v = Math.round(n * 100), i = String(Math.floor(v / 100)).replace(/\B(?=(\d{3})+$)/g, '.'), c = v % 100; return i + (c ? ',' + (c < 10 ? '0' : '') + c : '') + ' €'; }
  function perc(a) { return (a === 8 ? 'l\'' : 'il ') + a + '%'; }
  var ultima = '';
  function render() {
    var tq = $('quanto').value.trim(), q = leggi(tq), tg = $('gia').value.trim(), gia = tg ? leggi(tg) : 0;
    $('res').innerHTML = ''; $('cbox').hidden = true;
    if (!tq) { $('out').innerHTML = '<div class="hint">Scrivi quanto vuoi dare: ti diciamo se puoi darli in contanti, se c\'è una tassa e cosa scrivere nel bonifico.</div>'; return; }
    if (q === null || q <= 0 || gia === null) { $('out').innerHTML = '<div class="hint">Scrivi la cifra solo con i numeri, per esempio 500.</div>'; return; }
    var x = { rel: $('rel').value, quanto: q, modo: radio('modo'), tipo: radio('tipo'), gia: gia, dis: $('dis').checked }, r = calcola(x), h = '', top;
    if (r.contantiVietati) top = '<div class="big" style="font-size:clamp(28px,6vw,44px)">❌ In contanti no</div><div class="sub">Da 5.000 € in su i contanti sono vietati, anche tra parenti e anche a rate. Fai un bonifico.</div>';
    else if (x.tipo === 'prestito') top = '<div class="big" style="font-size:clamp(28px,6vw,44px)">🟡 È un prestito, non un regalo</div><div class="sub">L\'imposta di donazione riguarda i regali. Per un prestito lascia una traccia chiara.</div>';
    else if (x.tipo === 'festa') top = '<div class="big" style="font-size:clamp(28px,6vw,44px)">✅ Puoi darli</div><div class="sub">I regali per le feste non pagano tasse e non serve il notaio, se la cifra è adatta a quello che possiedi.</div>';
    else if (r.tassa > 0) top = '<div class="big">' + eur(r.tassa) + ' <small>di imposta</small></div><div class="sub">È ' + perc(r.aliquota) + ' su ' + eur(r.imponibile) + (r.franchigia ? ', la parte sopra la soglia di ' + eur(r.franchigia) : ': per questa parentela non c\'è una soglia') + '.</div>';
    else top = '<div class="big" style="font-size:clamp(28px,6vw,44px)">✅ Nessuna imposta</div><div class="sub">Non superi la soglia di ' + eur(r.franchigia) + '. ' + (r.resta > 0 ? 'Ti restano ' + eur(r.resta) + ' senza imposta per questa persona.' : 'Hai usato tutta la soglia: sopra questa cifra si paga ' + perc(r.aliquota) + '.') + '</div>';
    $('out').innerHTML = top;
    if (x.modo === 'contanti') h += r.contantiVietati
      ? scheda('no', 'CONTANTI', 'Vietati da 5.000 € in su', 'La multa va da 1.000 a 50.000 €, per chi dà e per chi riceve. Non serve dividerli in più volte.')
      : scheda('si', 'CONTANTI', 'Sotto i 5.000 € puoi', 'Con il bonifico però resta la prova di chi ha dato i soldi e perché.');
    if (x.tipo === 'festa') h += scheda('forse', 'ATTENZIONE', 'Non c\'è una cifra fissa', 'Il regalo deve essere piccolo rispetto a quello che possiedi tu. Se è una somma importante, scegli "Somma importante" qui sopra.');
    if (r.notaio) h += scheda('forse', 'NOTAIO', 'Per una somma importante serve l\'atto dal notaio', 'Con due testimoni. Il bonifico da solo non basta: senza atto la donazione può essere annullata.' + (r.tassa > 0 ? ' L\'imposta si paga con l\'atto.' : ''));
    if (x.tipo === 'grande' && gia > 0) h += scheda('forse', 'GIÀ DONATO', 'Abbiamo contato anche i ' + eur(gia) + ' già dati', 'La soglia vale per ogni persona che riceve e conta anche le donazioni che le hai già fatto.');
    if (x.dis && x.tipo === 'grande') h += scheda('si', 'DISABILITÀ GRAVE', 'Soglia più alta: 1.500.000 €', 'Vale per qualsiasi parentela.');
    var co = causale(x, new Date().getFullYear());
    h += scheda('si', 'COSA FARE ADESSO', x.modo === 'contanti' && !r.contantiVietati ? 'Se puoi, fai un bonifico' : 'Scrivi una causale chiara', x.tipo === 'prestito'
      ? 'Scrivete su un foglio la cifra e quando verrà restituita, con data e firma di tutti e due. Nel bonifico scrivi che è un prestito.'
      : 'Chi riceve non mette il regalo nel 730. Se il Fisco chiede spiegazioni, la causale è la prova.');
    $('res').innerHTML = h;
    ultima = co; $('ctxt').textContent = co; $('cbox').hidden = false; $('ccp').textContent = '📋 Copia la causale';
  }
  [].forEach.call(document.querySelectorAll('.calc input,.calc select'), function (e) { e.addEventListener('input', render); e.addEventListener('change', render); });
  function copia(bt, t, ok) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { bt.textContent = ok; }, function () { prompt('Copia:', t); }); }
  $('ccp').addEventListener('click', function () { copia(this, ultima, '✅ Causale copiata'); });
  $('cp').addEventListener('click', function () { copia(this, 'https://trendlampo.it/calcolatori/soldi-a-figli-e-nipoti-quanto-puoi-dare.html', '✅ Link copiato'); });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
