/* Trend Lampo – mini verifiche "Ti spetta?" negli approfondimenti.
   Uso: <section class="calc" data-calc="bollo2027"></section> + <script src="/verifica.js" defer></script>
   Risultato indicativo: la conferma la danno sempre gli enti ufficiali. */
(function () {
  var css = "" +
    ".calc{border:3px solid var(--k,#0b0b0b);border-radius:14px;padding:18px 18px 20px;margin:24px 0;background:#fff}" +
    ".calc h2{margin:0 0 4px;font-size:24px}" +
    ".calc .sub{font-size:15px;color:var(--m,#4a4a46);margin:0 0 14px}" +
    ".calc fieldset{border:0;padding:0;margin:0 0 14px}" +
    ".calc legend,.calc label.q{display:block;font-weight:900;margin-bottom:6px;font-size:16px}" +
    ".calc .opts{display:flex;flex-wrap:wrap;gap:8px}" +
    ".calc .opts label{display:flex;align-items:center;gap:8px;min-height:44px;padding:8px 12px;border:2px solid #d9d4c3;border-radius:10px;cursor:pointer;font-size:15px;background:#faf8f1}" +
    ".calc .opts input{width:20px;height:20px;accent-color:#0b0b0b}" +
    ".calc .opts label:has(input:checked){border-color:#0b0b0b;background:var(--y,#FFD400)}" +
    ".calc input[type=number],.calc select{font:inherit;font-size:17px;min-height:46px;padding:6px 10px;border:2px solid #0b0b0b;border-radius:10px;width:100%;max-width:240px;background:#fff}" +
    ".calc .row{display:flex;flex-wrap:wrap;gap:10px}" +
    ".calc button{font:inherit;font-weight:900;font-style:italic;font-size:18px;min-height:52px;padding:0 22px;border-radius:10px;border:3px solid #0b0b0b;background:#0b0b0b;color:var(--y,#FFD400);cursor:pointer}" +
    ".calc button:focus-visible,.calc .opts label:focus-within{outline:3px solid var(--y,#FFD400);outline-offset:2px}" +
    ".calc .res{margin-top:16px;border-radius:12px;padding:14px 16px;font-size:16px;display:none}" +
    ".calc .res.on{display:block}" +
    ".calc .res b.t{display:block;font-size:22px;font-style:italic;font-weight:900;margin-bottom:4px}" +
    ".calc .res.ok{background:#e4f6e8;border:3px solid #1f8a3a}" +
    ".calc .res.no{background:#fde8e6;border:3px solid #c62a1c}" +
    ".calc .res.forse{background:#fff6cc;border:3px solid #b08a00}" +
    ".calc .res ul{margin:8px 0 0;padding-left:20px}" +
    ".calc .nota{font-size:13px;color:var(--m,#4a4a46);margin:12px 0 0}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function radios(name, legend, opts) {
    var h = '<fieldset><legend>' + legend + '</legend><div class="opts">';
    opts.forEach(function (o) {
      h += '<label><input type="radio" name="' + name + '" value="' + o[0] + '"> ' + o[1] + '</label>';
    });
    return h + '</div></fieldset>';
  }
  function val(f, n) { var e = f.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : null; }
  function num(f, n) { var e = f.querySelector('[name="' + n + '"]'); var v = e && e.value !== "" ? Number(String(e.value).replace(",", ".")) : NaN; return v; }
  function show(box, cls, title, items, extra) {
    var h = '<b class="t">' + title + '</b>';
    if (items && items.length) { h += '<ul>' + items.map(function (i) { return '<li>' + i + '</li>'; }).join("") + '</ul>'; }
    if (extra) h += '<p style="margin:8px 0 0">' + extra + '</p>';
    box.className = "res on " + cls; box.innerHTML = h; box.focus();
  }
  function build(sec, title, sub, fields, nota, check) {
    sec.setAttribute("aria-labelledby", sec.dataset.calc + "-t");
    sec.innerHTML = '<h2 id="' + sec.dataset.calc + '-t">✅ ' + title + '</h2><p class="sub">' + sub + '</p>' +
      '<form novalidate>' + fields + '<button type="submit">Verifica</button>' +
      '<div class="res" role="status" aria-live="polite" tabindex="-1"></div></form>' +
      '<p class="nota">' + nota + '</p>';
    var f = sec.querySelector("form"), box = sec.querySelector(".res");
    f.addEventListener("submit", function (e) { e.preventDefault(); check(f, box); });
  }

  var CALC = {
    bollo2027: function (sec) {
      build(sec, "La tua auto è esente dal bollo 2027?", "Rispondi a 5 domande guardando il libretto (carta di circolazione).",
        radios("chi", "1. A chi è intestata l'auto?", [["pf", "A una persona"], ["soc", "A una società o ditta"]]) +
        '<fieldset><label class="q" for="b-kw">2. Potenza in kW (libretto, voce P.2)</label><input id="b-kw" name="kw" type="number" inputmode="decimal" min="1" max="1000" placeholder="es. 66"></fieldset>' +
        radios("ali", "3. Alimentazione (libretto, voce P.3)", [["bg", "Benzina o diesel"], ["ibr", "Ibrida benzina/diesel"], ["bif", "Benzina + GPL o metano"], ["ele", "Solo elettrica"]]) +
        radios("ass", "4. È assicurata?", [["si", "Sì"], ["no", "No / polizza sospesa"]]) +
        radios("altri", "5. L'intestatario ha altre auto o moto per cui paga il bollo?", [["no", "No, solo questa"], ["piu", "Sì, ma più potenti di questa"], ["meno", "Sì, almeno una meno potente"]]),
        "Risultato indicativo, secondo la legge 209/2026 e la guida ACI. Nelle Regioni a statuto speciale e Province autonome valgono accordi propri. Controlla sempre con la tua Regione o con l'ACI.",
        function (f, box) {
          var chi = val(f, "chi"), kw = num(f, "kw"), ali = val(f, "ali"), ass = val(f, "ass"), altri = val(f, "altri");
          if (!chi || isNaN(kw) || !ali || !ass || !altri) return show(box, "forse", "Rispondi a tutte le domande", [], "Mancano una o più risposte.");
          var no = [];
          if (chi === "soc") no.push("L'esenzione vale solo per le persone fisiche, non per società o ditte.");
          if (kw > 80) no.push("La potenza supera 80 kW (" + kw + " kW). Il limite è 80 kW, circa 109 cavalli.");
          if (ali === "ele") no.push("Le auto solo elettriche non rientrano in questa esenzione (spesso hanno già agevolazioni regionali).");
          if (ass === "no") no.push("L'auto deve essere regolarmente assicurata.");
          if (no.length) return show(box, "no", "Probabilmente NO", no, "Il bollo 2027 di questa auto andrebbe pagato come sempre.");
          if (altri === "meno") return show(box, "forse", "Dipende: forse no", ["L'esenzione vale per un solo veicolo a persona: quello meno potente.", "Se l'altro veicolo meno potente ha i requisiti, l'esenzione va a lui e questa auto paga."], "Controlla le potenze di tutti i veicoli intestati.");
          return show(box, "ok", "Probabilmente SÌ, è esente", ["Non devi fare nessuna domanda: non c'è un modulo nazionale.", "Vale per i bolli che scadono dal 1° gennaio al 31 dicembre 2027.", "Se il tuo bollo scade entro il 31 dicembre 2026, quello va pagato lo stesso."], "Attenzione agli SMS o alle email che chiedono di \"attivare\" l'esenzione: sono truffe.");
        });
    },

    ape2027: function (sec) {
      var anni = '<option value="">Anno</option>';
      for (var y = 1975; y >= 1950; y--) anni += '<option>' + y + '</option>';
      var mesi = '<option value="">Mese</option>' + ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"].map(function (m, i) { return '<option value="' + (i + 1) + '">' + m + '</option>'; }).join("");
      build(sec, "Potresti avere l'Ape sociale nel 2027?", "Secondo le regole proposte nella Manovra 2027 (non ancora approvata).",
        '<fieldset><legend>1. Quando sei nato?</legend><div class="row"><select name="mese" aria-label="Mese di nascita">' + mesi + '</select><select name="anno" aria-label="Anno di nascita">' + anni + '</select></div></fieldset>' +
        radios("cat", "2. In quale situazione sei?", [["dis", "Disoccupato, disoccupazione finita da almeno 3 mesi"], ["car", "Assisto da almeno 6 mesi un familiare convivente con disabilità grave"], ["inv", "Invalido civile al 74% o più"], ["gra", "Faccio un lavoro gravoso"], ["nes", "Nessuna di queste"]]) +
        '<fieldset><label class="q" for="a-c">3. Anni di contributi versati</label><input id="a-c" name="contr" type="number" inputmode="numeric" min="0" max="50" placeholder="es. 31"></fieldset>' +
        radios("inizio", "4. Quando hai versato il primo contributo?", [["prima", "Prima del 1996"], ["dopo", "Dal 1° gennaio 1996 in poi"]]),
        "Risultato indicativo. Le regole del 2027 dipendono dall'approvazione della Legge di Bilancio entro il 31 dicembre 2026. Per i requisiti esatti (anche le eventuali riduzioni) chiedi all'INPS o a un patronato.",
        function (f, box) {
          var m = Number(f.mese.value), y = Number(f.anno.value), cat = val(f, "cat"), c = num(f, "contr"), ini = val(f, "inizio");
          if (!m || !y || !cat || isNaN(c) || !ini) return show(box, "forse", "Rispondi a tutte le domande", [], "Mancano una o più risposte.");
          var no = [];
          // 63 anni e 6 mesi entro il 31/12/2027 -> nati entro giugno 1964
          var etaOk = (y < 1964) || (y === 1964 && m <= 6);
          if (!etaOk) no.push("Nel 2027 non arrivi a 63 anni e 6 mesi (servono: nati entro giugno 1964).");
          if (cat === "nes") no.push("L'Ape sociale spetta solo a disoccupati, caregiver, invalidi dal 74% e lavori gravosi.");
          var serve = cat === "gra" ? 36 : 30;
          if (cat !== "nes" && c < serve) no.push("Servono almeno " + serve + " anni di contributi, ne hai " + c + ".");
          if (no.length) return show(box, "no", "Probabilmente NO nel 2027", no, "");
          if (ini === "dopo") return show(box, "forse", "Forse: dipende dalla Manovra", ["Oggi l'INPS non la concede a chi ha il primo contributo dal 1996.", "Il Governo ha proposto di aprirla anche a voi, se la pensione maturata non è più bassa dell'assegno sociale (546,24 euro al mese nel 2026).", "La proposta deve essere ancora votata."], "");
          return show(box, "ok", "Probabilmente SÌ, se la Manovra viene approvata", ["Fino a 1.500 euro al mese, fino alla pensione di vecchiaia.", "Prima si chiede all'INPS la verifica delle condizioni, poi la domanda.", "Puoi lavorare solo in modo autonomo occasionale, entro 5.000 euro l'anno."], "Le date delle domande 2027 le fissa l'INPS dopo l'approvazione della legge.");
        });
    },

    mamme2026: function (sec) {
      build(sec, "Ti spetta il bonus mamme 2026?", "4 domande. La domanda all'INPS va fatta entro il 31 dicembre 2026.",
        radios("lav", "1. Nel 2026 hai lavorato come dipendente o autonoma?", [["si", "Sì"], ["no", "No"]]) +
        radios("figli", "2. Quanti figli hai?", [["1", "1"], ["2", "2"], ["3", "3 o più"]]) +
        '<fieldset><label class="q" for="m-eta">3. Quanti anni ha il figlio più piccolo?</label><input id="m-eta" name="eta" type="number" inputmode="numeric" min="0" max="30" placeholder="es. 6"></fieldset>' +
        radios("red", "4. Il tuo reddito da lavoro del 2026 è fino a 40.000 euro?", [["si", "Sì"], ["no", "No, è più alto"]]),
        "Risultato indicativo. Ci sono casi particolari ed esclusioni legate al tipo di contratto: prima di fare domanda controlla la scheda ufficiale INPS.",
        function (f, box) {
          var lav = val(f, "lav"), fi = val(f, "figli"), eta = num(f, "eta"), red = val(f, "red");
          if (!lav || !fi || isNaN(eta) || !red) return show(box, "forse", "Rispondi a tutte le domande", [], "Mancano una o più risposte.");
          var no = [];
          if (lav === "no") no.push("Il bonus è per le lavoratrici dipendenti o autonome.");
          if (fi === "1") no.push("Servono almeno 2 figli.");
          if (fi === "2" && eta >= 10) no.push("Con 2 figli vale finché il più piccolo non compie 10 anni.");
          if (fi === "3" && eta >= 18) no.push("Con 3 o più figli vale finché il più piccolo non compie 18 anni.");
          if (red === "no") no.push("Il reddito da lavoro deve essere fino a 40.000 euro.");
          if (no.length) return show(box, "no", "Probabilmente NO", no, "");
          return show(box, "ok", "Probabilmente SÌ", ["60 euro per ogni mese di lavoro del 2026: fino a 720 euro.", "Non arriva da solo: fai domanda all'INPS entro il 31 dicembre 2026.", "Online, con un patronato o al Contact Center INPS."], "");
        });
    }
  };

  document.querySelectorAll("section.calc[data-calc]").forEach(function (s) {
    var fn = CALC[s.dataset.calc]; if (fn) fn(s);
  });
})();
