/* Trend Lampo – PREZZI per il calcolatore "Pieno di benzina e diesel: quanto spendi nella tua regione".
   PER AGGIORNARE: cambia solo questo file (data, ora e numeri), copiandoli dalla pagina MIMIT/Osservaprezzi
   o da un articolo che la riporta. Prezzi medi fuori autostrada: benzina e gasolio SELF, GPL SERVITO.
   Fonti dati del 21/12/2026 ore 8:00 (MIMIT): Automoto 21/12 (regioni), Quattroruote 21/12 ore 10:47
   (medie Italia e autostrada), RDS 21/12 (medie del 30/11/2026). */
window.TL_PREZZI = {
  data: '21 dicembre 2026',
  ora: '8:00',
  // regione: [benzina, gasolio, gpl]
  regioni: {
    'Abruzzo': [1.876, 2.138, 0.839],
    'Basilicata': [1.896, 2.136, 0.835],
    'Calabria': [1.879, 2.143, 0.858],
    'Campania': [1.863, 2.112, 0.805],
    'Emilia-Romagna': [1.862, 2.130, 0.841],
    'Friuli Venezia Giulia': [1.874, 2.139, 0.844],
    'Lazio': [1.871, 2.132, 0.823],
    'Liguria': [1.866, 2.132, 0.896],
    'Lombardia': [1.855, 2.120, 0.840],
    'Marche': [1.870, 2.133, 0.870],
    'Molise': [1.889, 2.148, 0.846],
    'Piemonte': [1.861, 2.128, 0.833],
    'Puglia': [1.874, 2.124, 0.812],
    'Sardegna': [1.878, 2.140, 0.896],
    'Sicilia': [1.874, 2.134, 0.865],
    'Toscana': [1.874, 2.133, 0.842],
    'Trentino Alto Adige – Bolzano': [1.883, 2.145, 0.905],
    'Trentino Alto Adige – Trento': [1.869, 2.135, 0.873],
    'Umbria': [1.881, 2.140, 0.856],
    "Valle d'Aosta": [1.876, 2.146, 0.919],
    'Veneto': [1.857, 2.123, 0.853]
  },
  italia: [1.867, 2.129, 0.840],
  autostrada: [1.910, 2.165, 0.934],
  // medie Italia di un giorno passato, per il confronto (null = dato non disponibile)
  prima: { data: '30 novembre', prezzi: [1.917, 2.185, null] }
};
