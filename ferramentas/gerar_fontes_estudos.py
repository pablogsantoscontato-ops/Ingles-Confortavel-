"""Gera js/dados/fontes.js a partir de listas publicadas por pesquisadores.
Uso: python ferramentas/gerar_fontes_estudos.py ngsl.csv ngsl_suplementar.csv ngsl_falado.txt cefrj.csv
 - NGSL 1.2 e NGSL-Spoken 1.2: https://www.newgeneralservicelist.com (CC BY-SA 4.0)
 - CEFR-J Vocabulary Profile 1.5: https://github.com/openlanguageprofiles/olp-en-cefrj (uso livre com citação)"""
import csv, pathlib, re, sys
ngsl, sup, fala, cefr = sys.argv[1:5]
limpa = lambda w: w.strip().lstrip('\ufeff').lower()
ok = lambda w: re.fullmatch(r"[a-z][a-z'-]*", w)
# "pause" e "unclear" são marcas da transcrição das conversas, não palavras ditas; palavrões ficam fora
FORA = {'pause', 'unclear', 'damn', 'prick', 'rape', 'retard'}
lista = lambda it: list(dict.fromkeys(w for w in it if ok(w) and w not in FORA))
ler = lambda f: pathlib.Path(f).read_text(encoding='utf-8-sig').splitlines()
geral = lista(limpa(l.split(',')[0]) for f in (ngsl, sup) for l in ler(f) if not l.startswith('#'))
falado = lista(limpa(l) for l in ler(fala))
nivel = {}
for r in csv.DictReader(ler(cefr)):
    w = limpa(r['headword'].split('/')[0])
    if ok(w) and w not in FORA and r['CEFR'] in 'A1A2B1B2' and r['CEFR'] < nivel.get(w, 'Z'): nivel[w] = r['CEFR']
out = ['/* Gerado por ferramentas/gerar_fontes_estudos.py. Listas de pesquisadores, usadas para conferir o deck.',
       '   NGSL 1.2 e NGSL-Spoken 1.2: Browne, Culligan e Phillips (2013), CC BY-SA 4.0. Adaptação: tiramos marcas de transcrição e termos ofensivos.',
       '   CEFR-J Vocabulary Profile 1.5: Yukio Tono, Tokyo University of Foreign Studies. Uso livre com citação. Cada palavra fica no nível mais baixo em que aparece. */',
       f"export const NGSL_FALADO = '{' '.join(falado)}';".replace("'", '`'), f"export const NGSL = `{' '.join(geral)}`;",
       'export const CEFR = {' + ', '.join(f"{n}: `{' '.join(w for w, v in nivel.items() if v == n)}`" for n in ('A1', 'A2', 'B1', 'B2')) + '};']
(pathlib.Path(__file__).resolve().parent.parent / 'js/dados/fontes.js').write_text('\n'.join(out) + '\n', encoding='utf-8')
print(len(geral), len(falado), {n: sum(v == n for v in nivel.values()) for n in ('A1', 'A2', 'B1', 'B2')})
