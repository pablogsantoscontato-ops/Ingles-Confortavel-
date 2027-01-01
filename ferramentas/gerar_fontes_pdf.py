"""Gera js/pdf/fontes.js: Inter e Schibsted Grotesk em pesos fixos, só com letras latinas, para o PDF.
Uso: pip install fonttools brotli && python ferramentas/gerar_fontes_pdf.py"""
import base64, io, pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.subset import Subsetter, Options
raiz = pathlib.Path(__file__).resolve().parent.parent
saida = ['/* Gerado por ferramentas/gerar_fontes_pdf.py. Inter e Schibsted Grotesk, licença SIL OFL 1.1. */']
comum = None
for nome, arq, peso in [('texto', 'inter', 400), ('forte', 'inter', 650), ('titulo', 'schibsted-grotesk', 700)]:
    f = TTFont(raiz / f'vendor/fonts/{arq}-latin-wght.woff2')
    f = instantiateVariableFont(f, {a.axisTag: peso if a.axisTag == 'wght' else a.defaultValue for a in f['fvar'].axes})
    o = Options(); o.layout_features = []; o.hinting = False; o.name_IDs = [1, 2, 4, 6]; o.notdef_outline = True
    s = Subsetter(o); s.populate(unicodes=[*range(0x20, 0x7F), *range(0xA0, 0x180), 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026]); s.subset(f)
    f.flavor = None; b = io.BytesIO(); f.save(b)
    cm = set(f.getBestCmap()); comum = cm if comum is None else comum & cm
    saida.append(f"export const {nome} = '{base64.b64encode(b.getvalue()).decode()}';"); print(nome, len(b.getvalue()), len(cm))
saida.append(f"export const LETRAS = new Set({sorted(comum)});")
(raiz / 'js/pdf/fontes.js').write_text('\n'.join(saida) + '\n')
