#!/usr/bin/env python3
"""Genera le pagine di sezione e aggiorna home, video.html, articoli e sitemap.

Fonte unica: dati/sito.json
  - "archivio": true su sezione, articolo o strumento = fuori da menu, home, sezioni e sitemap,
    con noindex e senza annunci. La pagina resta apribile (i link dei vecchi video funzionano).
    "nuova" = pagina aggiornata da proporre a chi apre un articolo d'archivio.
  - sezioni: id, nome, desc, sotto (sottocategorie)
  - articoli: file, sezione, sotto, titolo, testo, data (AAAA-MM-GG)
  - video: id YouTube, sezione, titolo (il primo è il più recente)
  - strumenti: file (calcolatori/xxx.html), emoji, titolo, testo, sezione
    (il primo è il più nuovo: i primi 2 hanno il bollino NUOVO in home)

Per un nuovo calcolatore: aggiungilo IN CIMA a "strumenti" e rilancia lo script:
finisce in cima al riquadro "Fai il tuo calcolo" della home e della sua sezione.

Per un nuovo articolo o Short: aggiungilo IN CIMA alla lista giusta in
dati/sito.json e lancia `python3 strumenti/genera_sezioni.py` dalla radice del repo.
"""
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
D = json.load(open('dati/sito.json', encoding='utf-8'))
TUTTE = D['sezioni']
SEZ = [s for s in TUTTE if not s.get('archivio')]
TUTTI_ART = sorted(D['articoli'], key=lambda a: a['data'], reverse=True)
ART = [a for a in TUTTI_ART if not a.get('archivio')]
ARCH = [a for a in TUTTI_ART if a.get('archivio')]
VID = D['video']
_STR = D.get('strumenti', [])
STR = [x for x in _STR if not x.get('archivio')]
_noti = {x['file'] for x in _STR}
for _f in sorted(os.listdir('calcolatori')):
    if _f.endswith('.html') and _f != 'index.html' and 'calcolatori/' + _f not in _noti:
        print('ATTENZIONE: calcolatori/' + _f + ' non è in dati/sito.json "strumenti": non compare in home')
NOME = {s['id']: s['nome'] for s in TUTTE}
MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
e = lambda s: html.escape(s, quote=True)


def data_it(d):
    y, m, g = d.split('-')
    return f'{int(g)} {MESI[int(m) - 1]} {y}'


def menu(attiva=None):
    out = []
    for s in SEZ:
        cur = ' aria-current="page"' if s['id'] == attiva else ''
        out.append(f'<a href="/{s["id"]}/"{cur}>{e(s["nome"])}</a>')
    cur = ' aria-current="page"' if attiva == 'video' else ''
    out.append(f'<a href="/video.html"{cur}>Video</a>')
    out.append('<a href="/calcolatori/" style="background:#FFD400;color:#0b0b0b;font-weight:900">🧮 Calcolatori</a>')
    cur = ' aria-current="page"' if attiva == 'chi-siamo' else ''
    out.append(f'<a href="/chi-siamo/"{cur}>Chi siamo</a>')
    return '\n      '.join(out)


def card(a, con_sez=False):
    tag = f'{NOME[a["sezione"]]} · {a["sotto"]}' if con_sez else a['sotto']
    return (f'<a class="art" href="/approfondimenti/{e(a["file"])}" data-sub="{e(a["sotto"])}">\n'
            f'        <span class="tag">{e(tag)}</span>\n'
            f'        <h3>{e(a["titolo"])}</h3>\n'
            f'        <p>{e(a["testo"])}</p>\n'
            f'        <span class="when">{data_it(a["data"])} · Leggi →</span>\n'
            f'      </a>')


CSS_STR = '''/* strumenti (generato) */
.str{background:#0b0b0b;color:#fff;padding:30px max(5vw,16px) 34px;border-bottom:6px solid #FFD400}
.str .in{max-width:1180px;margin:0 auto;display:block}
.str h2{font-family:Montserrat,sans-serif;font-weight:900;font-style:italic;font-size:clamp(28px,4.4vw,44px);line-height:1.05;margin:0;color:#FFD400}
.str .str-dek{margin:8px 0 18px;font-size:17px;font-weight:600;color:#e8e8e8}
.str-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.str-g a{display:flex;align-items:center;gap:14px;background:#1c1c1c;border:2px solid #333;border-radius:14px;padding:14px 16px;color:#fff;text-decoration:none;min-height:76px;transition:border-color .12s,transform .12s}
.str-g a:hover,.str-g a:focus-visible{border-color:#FFD400;transform:translateY(-2px)}
.str-g .em{font-size:32px;line-height:1;flex:none}
.str-g b{display:block;font-weight:900;font-size:17px;line-height:1.25;color:#FFD400}
.str-g small{display:block;font-size:14px;line-height:1.35;color:#d6d6d6;margin-top:3px}
.str-g .go{margin-left:auto;flex:none;font-weight:900;font-size:22px;color:#FFD400}
.str-g .nw{display:inline-block;background:#FFD400;color:#0b0b0b;font-size:11px;font-weight:900;padding:2px 7px;border-radius:5px;margin-right:6px;vertical-align:2px}
.str{scroll-margin-top:70px}
@media(max-width:700px){.str{scroll-margin-top:200px}.str-g{grid-template-columns:1fr}}
@media(max-width:600px){.hero .stage{display:none}}
.str-all{display:inline-block;margin-top:18px;background:#FFD400;color:#0b0b0b;font-weight:900;font-size:17px;padding:13px 20px;border-radius:10px;text-decoration:none}
/* fine strumenti */'''


def strumenti_html(lista, titolo, dek, nuovi=2, tutti=True):
    if not lista:
        return ''
    righe = []
    for i, x in enumerate(lista):
        nw = '<span class="nw">NUOVO</span>' if i < nuovi else ''
        righe.append(f'<a href="/{e(x["file"])}"><span class="em" aria-hidden="true">{x["emoji"]}</span>'
                     f'<span><b>{nw}{e(x["titolo"])}</b><small>{e(x["testo"])}</small></span>'
                     f'<span class="go" aria-hidden="true">→</span></a>')
    piede = f'<a class="str-all" href="/calcolatori/">Tutti {'gli' if len(STR) in (8, 11) else 'i'} {len(STR)} strumenti gratuiti →</a>' if tutti else ''
    return f'''<section class="str" id="strumenti" aria-labelledby="str-h">
  <div class="in">
    <h2 id="str-h">{titolo}</h2>
    <p class="str-dek">{dek}</p>
    <div class="str-g">
      {chr(10).join("      " + r for r in righe).strip()}
    </div>
    {piede}
  </div>
</section>'''


def vcard(v):
    i = e(v['id'])
    return (f'<a class="v" href="https://www.youtube.com/shorts/{i}" target="_blank" rel="noopener">'
            f'<span class="th"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/{i}/oardefault.jpg" '
            f'onerror="this.onerror=null;this.src=\'https://i.ytimg.com/vi/{i}/hqdefault.jpg\'"><span class="pl"></span></span>'
            f'<h3>{e(v["titolo"])}</h3></a>')


def video_html(s, vids):
    if not vids:
        return ''
    n = e(s['nome'])
    return (f'<h2>Video di {n}</h2>\n  <div class="vids">\n    ' + ''.join(vcard(v) for v in vids)
            + f'\n  </div>\n  <div class="yt"><a class="btn d" href="/video.html#{n}">Tutti i video di {n} →</a></div>')


# ---------- pagine di sezione ----------
TPL_HEAD = open('approfondimenti/musetti-australian-open-2027-testa-di-serie.html', encoding='utf-8').read()
STYLE = TPL_HEAD[TPL_HEAD.index('<style>'):TPL_HEAD.index('/* apertura 3D')] + '''/* pagine di sezione */
nav .menu{display:flex;flex-wrap:wrap;gap:4px;margin-left:auto}
nav .menu a{text-decoration:none;font-weight:700;font-size:15px;padding:10px 12px;border-radius:6px}
nav .menu a:hover{background:#222}
nav .menu a[aria-current=page]{background:var(--y);color:var(--k)}
header .in,main{max-width:1180px}
.crumb{font-size:14px;font-weight:700;margin:0 0 6px}.crumb a{text-decoration:none}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}
.chips button{font:inherit;font-weight:900;font-size:15px;min-height:44px;padding:0 16px;border-radius:999px;border:3px solid var(--k);background:var(--w);color:var(--k);cursor:pointer}
.chips button[aria-pressed=true]{background:var(--k);color:var(--y)}
.arts{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;margin-top:8px}
.art{display:flex;flex-direction:column;gap:8px;background:var(--y);color:var(--k);border:3px solid var(--k);border-radius:14px;padding:20px;text-decoration:none;transition:transform .12s,box-shadow .12s}
.art:hover,.art:focus-visible{transform:translate(-3px,-3px);box-shadow:6px 6px 0 var(--k);outline:none}
.art .tag{align-self:flex-start;background:var(--k);color:var(--y);font-weight:900;font-size:13px;padding:2px 8px;border-radius:4px}
.art h3{font-size:20px;font-weight:900;font-style:italic;margin:0;line-height:1.15}
.art p{margin:0;font-size:15px}
.art .when{margin-top:auto;font-weight:900;font-size:14px}
.art[hidden]{display:none}
.count{color:var(--m);font-size:15px;margin:22px 0 10px}
.vuoto{background:var(--g);border-radius:14px;padding:18px 20px}
.vids{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.v{display:flex;flex-direction:column;gap:8px;text-decoration:none;color:var(--k)}
.v .th{position:relative;aspect-ratio:9/16;border-radius:14px;overflow:hidden;background:#1a1a1a;border:3px solid var(--k)}
.v img{width:100%;height:100%;object-fit:cover;display:block}
.v .pl{position:absolute;right:10px;bottom:10px;width:38px;height:38px;border-radius:50%;background:rgba(0,0,0,.65);display:grid;place-items:center}
.v .pl::after{content:"";border-left:12px solid #fff;border-top:8px solid transparent;border-bottom:8px solid transparent;margin-left:4px}
.v h3{font-size:15px;line-height:1.3;margin:0;font-weight:700}
.v:hover .th,.v:focus-visible .th{outline:3px solid var(--y);outline-offset:2px}
.altre{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}
''' + CSS_STR + '''
@media(max-width:700px){nav .menu{width:100%;margin-left:0}nav .menu a{padding:8px 10px;font-size:14px}}
</style>'''
# Coda dell'intestazione uguale per tutte le pagine di sezione (niente dati dell'articolo modello)
HEAD_COMUNE = '''<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#FFD400">
<link rel="icon" type="image/png" sizes="48x48" href="/icone/favicon-48.png">
<link rel="apple-touch-icon" href="/icone/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Trend Lampo">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
'''
ADSENSE = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4440783074052637" crossorigin="anonymous"></script>\n'


def head_tail(sid, archivio=False):
    return (HEAD_COMUNE + ('<meta name="robots" content="noindex,follow">\n' if archivio else '')
            + f'<meta property="og:image" content="https://trendlampo.it/img/og/{sid}.jpg">\n'
            + '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
            + '<meta name="twitter:card" content="summary_large_image">\n' + ('' if archivio else ADSENSE))


PAGINA_ARCH = {'id': 'archivio', 'nome': 'Archivio', 'desc': 'Notizie passate o superate, tenute qui per chi le cerca. Per le regole di oggi usa le altre sezioni.', 'sotto': [], 'archivio': True, 'og': 'index'}
for s in TUTTE + [PAGINA_ARCH]:
    _a = bool(s.get('archivio'))
    arts = ARCH if s['id'] == 'archivio' else [a for a in (ARCH if _a else ART) if a['sezione'] == s['id']]
    vids = [v for v in VID if v['sezione'] == s['id']][:12]
    usate = [x for x in s['sotto'] if any(a['sotto'] == x for a in arts)]
    chips = ''.join(f'<button type="button" aria-pressed="false" data-sub="{e(x)}">{e(x)}</button>' for x in usate)
    grid = '\n      '.join(card(a, s['id'] == 'archivio') for a in arts) if arts else ''
    vuoto = '' if arts else '<p class="vuoto">Gli approfondimenti di questa sezione arrivano presto. Intanto guarda i video qui sotto.</p>'
    altre = ''.join(f'<a class="btn l" href="/{x["id"]}/">{e(x["nome"])}</a>' for x in SEZ if x['id'] != s['id'])
    page = f'''<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(s["nome"])}: notizie e approfondimenti | Trend Lampo</title>
<meta name="description" content="{e(s["desc"])}">
<link rel="canonical" href="https://trendlampo.it/{s["id"]}/">
<meta property="og:title" content="{e(s["nome"])} | Trend Lampo">
<meta property="og:description" content="{e(s["desc"])}">
<meta property="og:type" content="website">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,500;0,700;0,900;1,900&display=swap" rel="stylesheet">
{STYLE}
{head_tail(s.get("og", s["id"]), _a)}</head>
<body>
<nav aria-label="Sezioni">
  <div class="in">
    <a class="brand" href="/"><b>⚡ TREND</b> LAMPO</a>
    <div class="menu">
      {menu(s["id"])}
    </div>
  </div>
</nav>

<header>
  <div class="in">
    <p class="crumb"><a href="/">Home</a> › {e(s["nome"])}</p>
    <h1>{e(s["nome"])}</h1>
    <p class="dek">{e(s["desc"])}</p>
    <div class="chips" role="group" aria-label="Filtra per argomento" id="chips"><button type="button" aria-pressed="true" data-sub="">Tutto</button>{chips}</div>
  </div>
</header>
{strumenti_html([x for x in STR if x.get("sezione") == s["id"]], "🧮 Fai il tuo calcolo", "Strumenti gratuiti di " + e(s["nome"]) + ": metti i tuoi dati e hai la tua risposta.", nuovi=1)}

<main>
  <p class="count" id="count">{len(arts)} {"approfondimento" if len(arts) == 1 else "approfondimenti"}</p>
  {vuoto}
  <div class="arts" id="arts">
      {grid}
  </div>

  {video_html(s, vids)}

  <h2>Le altre sezioni</h2>
  <div class="altre">{altre}</div>
</main>

<footer>
  <div class="in">
    <span><strong style="color:#fff;font-style:italic">⚡ TREND LAMPO</strong> · La notizia che ti serve, in un lampo.</span>
    <span><a href="/privacy/">Privacy e cookie</a> · <a href="/chi-siamo/">Chi siamo</a> · <a href="/archivio/">Archivio</a> · <a href="/">trendlampo.it</a></span>
  </div>
</footer>
<script>
{{
  const chips=document.getElementById('chips'),cards=[...document.querySelectorAll('#arts .art')],count=document.getElementById('count');
  function show(sub){{
    let n=0;
    cards.forEach(c=>{{const ok=!sub||c.dataset.sub===sub;c.hidden=!ok;if(ok)n++;}});
    chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sub===sub)));
    count.textContent=n+(n===1?' approfondimento':' approfondimenti')+(sub?' su '+sub:'');
  }}
  chips.addEventListener('click',ev=>{{const b=ev.target.closest('button');if(!b)return;const sub=b.dataset.sub;history.replaceState(null,'',sub?'#'+encodeURIComponent(sub):location.pathname);show(sub);}});
  try{{const h=decodeURIComponent(location.hash.slice(1));if(h&&[...chips.querySelectorAll('button')].some(b=>b.dataset.sub===h))show(h);}}catch(err){{}}
}}
</script>
<script src="/app.js" defer></script>
<script data-goatcounter="https://trendlampo.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
</body>
</html>
'''
    os.makedirs(s['id'], exist_ok=True)
    open(f'{s["id"]}/index.html', 'w', encoding='utf-8').write(page)

# ---------- home ----------
ix = open('index.html', encoding='utf-8').read()
nav_new = '''<div class="links">
      ''' + menu() + '''
      <a class="cta" href="https://www.youtube.com/@trendlampo?sub_confirmation=1" target="_blank" rel="noopener">Iscriviti</a>
    </div>'''
ix = re.sub(r'<div class="links">.*?</div>', nav_new, ix, count=1, flags=re.S)

blocchi = []
for k, s in enumerate(SEZ):
    arts = [a for a in ART if a['sezione'] == s['id']][:10 if k == 0 else 5]
    chips = ''.join(f'<a href="/{s["id"]}/#{e(x)}">{e(x)}</a>' for x in s['sotto'])
    if arts:
        corpo = '<div class="arts">\n      ' + '\n      '.join(card(a) for a in arts) + '\n    </div>'
    else:
        vv = [v for v in VID if v['sezione'] == s['id']][:3]
        corpo = '<div class="sez-v">' + ''.join(
            f'<a href="https://www.youtube.com/shorts/{e(v["id"])}" target="_blank" rel="noopener">▶ {e(v["titolo"])}</a>' for v in vv) + '</div>'
    blocchi.append(f'''  <div class="sez" id="{s["id"]}">
    <div class="sez-h"><h3 class="disp"><a href="/{s["id"]}/">{e(s["nome"])}</a></h3><a class="sez-all" href="/{s["id"]}/">Tutto su {e(s["nome"])} →</a></div>
    <div class="sez-c">{chips}</div>
    {corpo}
  </div>''')
sez_html = f'''<!-- SEZIONI:INIZIO (generato da strumenti/genera_sezioni.py, non modificare a mano) -->
<section class="deep band" id="approfondimenti">
  <div class="in">
    <h2 class="disp">Le guide per argomento</h2>
    <p style="margin-top:14px">Le guide divise per argomento: cifre, date, a chi spetta, cosa fare e le fonti.</p>
{chr(10).join(blocchi)}
  </div>
</section>
<!-- SEZIONI:FINE -->'''
if '<!-- SEZIONI:INIZIO' in ix:
    ix = re.sub(r'<!-- SEZIONI:INIZIO.*?<!-- SEZIONI:FINE -->', lambda m: sez_html, ix, flags=re.S)
else:
    ix = re.sub(r'<section class="deep band" id="approfondimenti">.*?</section>', lambda m: sez_html, ix, count=1, flags=re.S)
CSS = '''/* sezioni (generato) */
.sez{margin-top:44px}
.sez-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 16px;border-bottom:4px solid var(--k);padding-bottom:8px}
.sez-h h3{font-size:clamp(28px,3.4vw,36px);margin:0}.sez-h h3 a{text-decoration:none}
.sez-all{margin-left:auto;font-weight:900;text-decoration:none}
.sez-c{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}
.sez-c a{text-decoration:none;font-weight:700;font-size:14px;padding:6px 12px;border:2px solid var(--k);border-radius:999px}
.sez-c a:hover{background:var(--y)}
.sez .arts{margin-top:14px}
.sez-v{display:grid;gap:8px;margin-top:14px}
.sez-v a{display:block;background:var(--k);color:var(--w);text-decoration:none;font-weight:700;border-radius:10px;padding:12px 14px}
.links a[aria-current=page]{background:var(--y);color:var(--k)}
/* fine sezioni */'''
if '/* sezioni (generato) */' in ix:
    ix = re.sub(r'/\* sezioni \(generato\) \*/.*?/\* fine sezioni \*/', lambda m: CSS, ix, flags=re.S)
else:
    ix = ix.replace('/* latest */', CSS + '\n\n/* latest */', 1)
str_html = ('<!-- STRUMENTI:INIZIO (generato da strumenti/genera_sezioni.py, non modificare a mano) -->\n'
            + strumenti_html(STR[:6], '🧮 Fai il tuo calcolo, gratis',
                             'Metti i tuoi dati e hai subito la tua risposta: pensione, bollo, multe, bollette, stipendio.')
            + '\n<!-- STRUMENTI:FINE -->')
if '<!-- STRUMENTI:INIZIO' in ix:
    ix = re.sub(r'<!-- STRUMENTI:INIZIO.*?<!-- STRUMENTI:FINE -->', lambda m: str_html, ix, flags=re.S)
else:
    ix = re.sub(r'<a class="calcban".*</a>\s*(?=<!-- SEZIONI:INIZIO)', lambda m: str_html + '\n\n', ix, count=1, flags=re.S)
if '/* strumenti (generato) */' in ix:
    ix = re.sub(r'/\* strumenti \(generato\) \*/.*?/\* fine strumenti \*/', lambda m: CSS_STR, ix, flags=re.S)
else:
    ix = ix.replace('/* latest */', CSS_STR + '\n\n/* latest */', 1)
vids_js = ',\n    '.join(json.dumps([v['id'], NOME[v['sezione']], v['titolo']], ensure_ascii=False) for v in [x for x in VID if x['sezione'] in {s['id'] for s in SEZ}][:25])
ix = re.sub(r'const vids=\[.*?\n  \];', lambda m: 'const vids=[\n    ' + vids_js + '\n  ];', ix, count=1, flags=re.S)
ix = re.sub(r"const cls=\{.*?\};", 'const cls=' + json.dumps({s['nome']: 's' for s in SEZ}, ensure_ascii=False) + ';', ix, count=1)
ix = ix.replace('<a class="btn dark" href="/video.html">Tutti i video →</a>', '<a class="btn dark" href="/video.html">Tutti i video, per sezione →</a>')
open('index.html', 'w', encoding='utf-8').write(ix)

# ---------- video.html ----------
vh = open('video.html', encoding='utf-8').read()
V = ','.join(json.dumps({'id': v['id'], 'c': NOME[v['sezione']], 't': v['titolo']}, ensure_ascii=False) for v in VID)
vh = re.sub(r'const V=\[.*?\];', lambda m: 'const V=[\n' + V + '];', vh, count=1, flags=re.S)
vh = re.sub(r"const cats=\[.*?\];", "const cats=" + json.dumps(['Tutti'] + [s['nome'] for s in TUTTE], ensure_ascii=False) + ";", vh, count=1)
vh = vh.replace('content="Tutti gli Short di Trend Lampo: notizie di servizio, sport, spettacolo e attualità in meno di un minuto."',
                'content="Tutti gli Short di Trend Lampo divisi per sezione: economia, società, salute, auto e strade, mondo e sport, in meno di un minuto."')
open('video.html', 'w', encoding='utf-8').write(vh)

# ---------- menu delle pagine fisse ----------
for p in ('chi-siamo/index.html', 'privacy/index.html'):
    t = open(p, encoding='utf-8').read()
    t2 = re.sub(r'<div class="menu">.*?</div>', lambda m: '<div class="menu">\n      ' + menu() + '\n    </div>', t, count=1, flags=re.S)
    if t2 != t:
        open(p, 'w', encoding='utf-8').write(t2)

# ---------- archivio: noindex, niente annunci, avviso in cima ----------
NOIDX = '<meta name="robots" content="noindex,follow">\n'


def archivia(p, avviso):
    t = o = open(p, encoding='utf-8').read()
    if 'name="robots"' not in t:
        t = t.replace('</head>', NOIDX + '</head>', 1)
    t = re.sub(r'<script async src="https://pagead2[^>]*></script>\n?', '', t)
    if avviso:
        t = re.sub(r'<!-- ARCHIVIO:INIZIO -->.*?<!-- ARCHIVIO:FINE -->\n?', '', t, flags=re.S)
        t = re.sub(r'(<main[^>]*>\n?)', lambda m: m.group(1) + '<!-- ARCHIVIO:INIZIO --><div class="box" style="border:3px solid #0b0b0b"><strong>🗂️ Articolo d\'archivio.</strong> ' + avviso + '</div><!-- ARCHIVIO:FINE -->\n', t, count=1)
    if t != o:
        open(p, 'w', encoding='utf-8').write(t)


for a in ARCH:
    nuova = f' <a href="/{e(a["nuova"])}"><strong>Leggi la pagina aggiornata →</strong></a>' if a.get('nuova') else ''
    archivia('approfondimenti/' + a['file'], f'È del {data_it(a["data"])}: oggi le cose possono essere cambiate.' + nuova)
for x in _STR:
    if x.get('archivio'):
        archivia(x['file'], 'Questo strumento non viene più aggiornato.')
archivia('video.html', '')

# ---------- articoli: link "indietro" verso la sezione ----------
for a in ARCH:
    p = f'approfondimenti/{a["file"]}'
    t = open(p, encoding='utf-8').read()
    t2 = re.sub(r'<a class="back" href="[^"]*">[^<]*</a>', '<a class="back" href="/archivio/">← Archivio</a>', t, count=1)
    if t2 != t:
        open(p, 'w', encoding='utf-8').write(t2)
for a in ART:
    p = f'approfondimenti/{a["file"]}'
    t = open(p, encoding='utf-8').read()
    t2 = re.sub(r'<a class="back" href="[^"]*">[^<]*</a>', f'<a class="back" href="/{a["sezione"]}/">← {e(NOME[a["sezione"]])}</a>', t, count=1)
    if t2 != t:
        open(p, 'w', encoding='utf-8').write(t2)

# ---------- sitemap ----------
sm = open('sitemap.xml', encoding='utf-8').read()
for s in SEZ:
    loc = f'https://trendlampo.it/{s["id"]}/'
    if loc not in sm:
        sm = sm.replace('</urlset>', f'  <url><loc>{loc}</loc><priority>0.9</priority></url>\n</urlset>')
FUORI = ['approfondimenti/' + a['file'] for a in ARCH] + [x['file'] for x in _STR if x.get('archivio')] + [s['id'] + '/' for s in TUTTE if s.get('archivio')] + ['video.html']
for f in FUORI:
    sm = re.sub(r'\s*<url><loc>https://trendlampo\.it/' + re.escape(f) + r'</loc>.*?</url>', '', sm)
open('sitemap.xml', 'w', encoding='utf-8').write(sm)
print('ok:', len(SEZ), 'sezioni,', len(ART), 'articoli,', len(VID), 'video')
