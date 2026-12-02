# Vigia do site: confere os links externos citados nos dados do site (fabricantes, catálogos, fotos, ferramentas,
# normas, notícias) e os vídeos do YouTube, e escreve um relatório em estudos/vigia/.
# Só leitura: não altera o site. O próprio pipesystem.com.br não é testado aqui (evita o bloqueio automático da Vercel).
# Uso: python scripts/vigia_links.py
import concurrent.futures as cf, datetime as dt, json, os, re, ssl, time, urllib.error, urllib.request
from collections import defaultdict
from urllib.parse import urlparse

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(RAIZ, 'site')
ARQS = ['catalog.js', 'logos.js', 'products.js', 'systems.js', 'normas.js', 'webtools.js', 'guias.js', 'comparativos.js', 'bim.js',
        'script.js', 'sinapi-regras.js', 'precos.js', 'noticias.json', 'cursos.json', 'vagas.json']
IGNORA = ('pipesystem.com.br', 'fonts.googleapis', 'fonts.gstatic', 'cdnjs.', 'cdn.jsdelivr', 'unpkg.com', 'schema.org', 'w3.org',
          'creativecommons.org', 'youtube.com/embed', 'img.youtube', 'i.ytimg', 'wa.me', 'mailto:', 'example.')
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
CTX = ssl.create_default_context()

def urls_e_origem():
    achados = defaultdict(set)
    for a in ARQS:
        p = os.path.join(SITE, a)
        if not os.path.exists(p): continue
        txt = open(p, encoding='utf-8').read()
        # aceita parênteses balanceados no meio (fotos da Wikimedia, DOI)
        for u in re.findall(r"https?://(?:[^\s'\"`<>()\\]|\([^\s'\"`<>()\\]*\))+", txt):
            u = u.rstrip('.,;')
            if '${' in u or any(i in u for i in IGNORA): continue
            if re.search(r'/(dp|insumo|composicoes)/?$', u): continue   # prefixos de modelo (o código completa o fim)
            achados[u].add(a)
    return achados

import threading
_trava, _ultimo = defaultdict(threading.Lock), {}
def _calma(u):
    # no máximo uma consulta a cada 1,2 s no mesmo domínio (evita o "muitas requisições")
    d = urlparse(u).netloc
    with _trava[d]:
        espera = _ultimo.get(d, 0) + 1.2 - time.time()
        if espera > 0: time.sleep(espera)
        _ultimo[d] = time.time()

def testa(u):
    _calma(u)
    for metodo in ('HEAD', 'GET'):
        try:
            req = urllib.request.Request(u, method=metodo, headers={'User-Agent': UA, 'Accept': '*/*', 'Accept-Language': 'pt-BR,pt;q=0.9'})
            with urllib.request.urlopen(req, timeout=20, context=CTX) as r:
                return r.status, ''
        except urllib.error.HTTPError as e:
            if metodo == 'HEAD' and e.code in (403, 404, 405, 429, 500, 501, 503):   # muitos servidores recusam HEAD
                if e.code == 429: time.sleep(5)
                continue
            return e.code, ''
        except Exception as e:
            if metodo == 'HEAD': continue
            return 0, type(e).__name__ + ': ' + str(e)[:80]
    return 0, 'sem resposta'

def youtube_ids():
    txt = open(os.path.join(SITE, 'guias.js'), encoding='utf-8').read()
    i = txt.index('const VIDEOS'); bloco = txt[i:txt.index('\n};', i)]   # só o bloco dos vídeos (os guias também têm "id")
    return sorted(set(re.findall(r"\bid: '([A-Za-z0-9_-]{11})'", bloco)))

def testa_yt(i):
    try:
        with urllib.request.urlopen(f'https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={i}&format=json', timeout=20, context=CTX) as r:
            return i, r.status, json.loads(r.read()).get('title', '')
    except urllib.error.HTTPError as e:
        return i, e.code, ''
    except Exception as e:
        return i, 0, str(e)[:60]

def main():
    hoje = dt.date.today().isoformat()
    achados = urls_e_origem()
    # um pouco de calma por domínio: agrupa e testa com poucos em paralelo
    res = {}
    with cf.ThreadPoolExecutor(max_workers=8) as ex:
        fut = {ex.submit(testa, u): u for u in sorted(achados)}
        for f in cf.as_completed(fut):
            res[fut[f]] = f.result()
    quebrados = {u: r for u, r in res.items() if r[0] in (404, 410) or (r[0] == 0 and 'Name' in r[1] or 'getaddrinfo' in r[1])}
    duvidosos = {u: r for u, r in res.items() if u not in quebrados and (r[0] == 0 or r[0] >= 400)}
    yt = [testa_yt(i) for i in youtube_ids()]
    yt_ruins = [(i, c) for i, c, _ in yt if c != 200]

    os.makedirs(os.path.join(RAIZ, 'estudos', 'vigia'), exist_ok=True)
    arq = os.path.join(RAIZ, 'estudos', 'vigia', f'relatorio-{hoje}.md')
    L = [f'# Vigia do site PipeSystem — {hoje}', '',
         f'- Links externos conferidos: {len(res)}',
         f'- Quebrados (404/410 ou domínio inexistente): {len(quebrados)}',
         f'- Duvidosos (bloqueio, erro de servidor ou sem resposta; conferir no navegador): {len(duvidosos)}',
         f'- Vídeos do YouTube conferidos: {len(yt)}; indisponíveis: {len(yt_ruins)}', '']
    def bloco(titulo, d):
        if not d: return
        L.append(f'## {titulo}'); L.append('')
        for u, (c, msg) in sorted(d.items()):
            L.append(f'- [{c or "erro"}] {u}  — em: {", ".join(sorted(achados[u]))}{("  (" + msg + ")") if msg else ""}')
        L.append('')
    bloco('Quebrados', quebrados)
    if yt_ruins:
        L += ['## Vídeos indisponíveis', ''] + [f'- [{c or "erro"}] https://youtu.be/{i}  — em: guias.js' for i, c in yt_ruins] + ['']
    if duvidosos:
        L += ['## Duvidosos (sites que recusam robôs ou estavam fora do ar na hora; conferir no navegador só se repetirem)', '']
        for cod in sorted({r[0] for r in duvidosos.values()}):
            us = sorted(u for u, r in duvidosos.items() if r[0] == cod)
            L.append(f'### {cod or "sem resposta"} ({len(us)})'); L += [f'- {u}  — em: {", ".join(sorted(achados[u]))}' for u in us]; L.append('')
    open(arq, 'w', encoding='utf-8').write('\n'.join(L))
    print(json.dumps({'relatorio': arq, 'links': len(res), 'quebrados': len(quebrados), 'duvidosos': len(duvidosos), 'videos': len(yt), 'videos_ruins': len(yt_ruins)}, ensure_ascii=False))

if __name__ == '__main__':
    main()
