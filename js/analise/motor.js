/* O motor da análise. Recebe as linhas do arquivo e devolve o resultado completo, só com regras e listas (sem IA e sem internet). */
import { PALAVRAS, TOTAL_USO, familiaDe, verboBase, limparCampo, frases, palavras, ehPalavra, codificar } from './texto.js';
import { compilar, tipoCondicional } from './padroes.js';
import { lerAnki, LIMITES, ErroArquivo } from './arquivo.js';
import { ESTRUTURAS } from '../dados/gramatica.js';
import { PHRASAL_TXT } from '../dados/phrasal.js';
import { EXPRESSOES_TXT } from '../dados/expressoes.js';
import { OFENSIVAS } from '../dados/ofensivas.js';
import { TEMAS } from '../dados/temas.js';
import { pontuar } from './nota.js';

export const PHRASAL = PHRASAL_TXT.split('\n').map((l) => { const [v, p, s, n, sig, ex, pt] = l.split('|'); return { v, p: p.split(' '), sep: s === 's', nivel: +n, nome: `${v} ${p}`, sig, ex, pt }; });
export const EXPRESSOES = EXPRESSOES_TXT.split('\n').map((l) => { const [sit, en, pt] = l.split('|'); return { sit, en: en.split(';')[0].replace(' _', '...'), variacoes: en.split(';'), pt }; });
export const FAIXAS = [100, 500, 1000, 2000, 3000, 5000];
export const ALVO_CARTAS = { 3: 8, 2: 4, 1: 2 }; // cartas para considerar a estrutura bem treinada, por peso

const GRAM = ESTRUTURAS.map((e) => ({ ...e, re: (e.padroes || []).map(compilar) }));
const PORVERBO = new Map();
PHRASAL.forEach((p, i) => { if (!PORVERBO.has(p.v)) PORVERBO.set(p.v, []); PORVERBO.get(p.v).push(i); });
for (const l of PORVERBO.values()) l.sort((a, b) => PHRASAL[b].p.length - PHRASAL[a].p.length);
// Expressões viram sequências de palavras, passadas pela mesma limpeza dos cartões. Índice pela primeira palavra.
const EXPR = new Map();
EXPRESSOES.forEach((e, i) => e.variacoes.forEach((v) => {
  const t = palavras(v.replace(/_/g, 'zzz')); const pergunta = t.at(-1) === '?'; if (pergunta) t.pop();
  if (!EXPR.has(t[0])) EXPR.set(t[0], []); EXPR.get(t[0]).push({ i, t });
}));

/* ---------- Qual coluna é inglês e qual é português ---------- */
const EN = new Set("the to and of is you that it i for on with this are not my have what do she he they was were your we be will can how there don't i'm it's isn't didn't".split(' '));
const PT = new Set('que não uma para com você eu é um os em está estou ele ela isso muito mas por seu sua minha meu na no da do foi são vou tem quando como mais ao das dos pra nós eles'.split(' '));
const ptCerto = new Set('que não uma para com você eu é um em está estou ele ela isso muito mas seu sua minha meu foi são vou tem quando pra nós eles esta este essa esse de'.split(' '));
const brutas = (t) => t.toLowerCase().replace(/[’`]/g, "'").match(/[a-zà-öø-ÿ]+(?:'[a-z]+)*/g) || [];
function pesoIdioma(txt) {
  const p = brutas(txt); let en = 0, pt = 0;
  for (const w of p) { if (EN.has(w)) en++; if (PT.has(w)) pt++; if (/[ãõçáéíóúâêô]/.test(w)) pt++; else if (familiaDe(w) < 3000) en += 0.35; }
  return { en, pt, n: p.length };
}
function acharColunas(linhas, tecnicas) {
  const larg = Math.min(LIMITES.colunas, linhas.slice(0, 2000).reduce((m, l) => Math.max(m, l.length), 0));
  const passo = Math.max(1, Math.floor(linhas.length / 400));
  const col = [];
  for (let c = 0; c < larg; c++) {
    if (tecnicas.has(c)) continue;
    let en = 0, pt = 0, n = 0, cheias = 0;
    for (let i = 0; i < linhas.length; i += passo) { const t = limparCampo((linhas[i][c] || '').slice(0, 600)); if (!t) continue; const p = pesoIdioma(t); en += p.en; pt += p.pt; n += p.n; cheias++; }
    if (n) col.push({ c, cheias, en: en / n, pt: pt / n, saldo: (en - pt) / n });
  }
  const melhor = (f) => col.filter((x) => x.cheias >= 1).sort(f)[0];
  const ing = melhor((a, b) => b.saldo * Math.min(1, b.cheias / 5) - a.saldo * Math.min(1, a.cheias / 5));
  if (!ing || ing.en < 0.12 || ing.saldo <= 0) return null;
  const por = col.filter((x) => x.c !== ing.c).sort((a, b) => b.pt - a.pt)[0];
  return { en: ing.c, pt: por && por.pt > 0.05 ? por.c : -1 };
}
/** true quando o lado "inglês" de um cartão está, na verdade, em português. */
function pareceOutraLingua(txt) {
  const p = brutas(txt); if (!p.length) return true;
  const pt = p.filter((w) => ptCerto.has(w) || /[ãõç]/.test(w)).length, en = p.filter((w) => EN.has(w)).length;
  return pt > en && pt / p.length >= 0.25;
}

/* ---------- Phrasal verbs ---------- */
const NO_MEIO = new Set('it them him her me us you that this these those the a an my your his our their some all everything something someone one'.split(' '));
const CORTA = new Set('to and but or so if when because that what who for of in at with from i he she we they is are was were not'.split(' '));
const DEPOIS = new Set('the a an my your his her our their this that these those top'.split(' '));
function acharPhrasals(toks, achou) {
  for (let i = 0; i < toks.length - 1; i++) {
    const t = toks[i]; if (!ehPalavra(t)) continue;
    const lista = PORVERBO.get(verboBase(t)) || PORVERBO.get(t); if (!lista) continue;
    for (const k of lista) {
      const { p, sep, v } = PHRASAL[k];
      if (p.every((x, j) => toks[i + 1 + j] === x)) {
        const dep = toks[i + 1 + p.length];
        if (v === 'get' && p[0] === 'over' && (dep === 'here' || dep === 'there')) continue;
        if (v === 'go' && p.length === 1 && p[0] === 'by' && (dep === 'car' || dep === 'bus' || dep === 'train')) continue;
        achou.add(k);
        if (v === 'get' && p.join(' ') === 'out of') continue; // "get out of here" também é "get out"
        break;
      }
      if (sep && p.length === 1 && NO_MEIO.has(toks[i + 1])) {
        let j = i + 2; const max = i + 5;
        while (j < toks.length && j < max && ehPalavra(toks[j]) && toks[j] !== p[0] && !CORTA.has(toks[j])) j++;
        if (toks[j] === p[0] && !(['on', 'in', 'off', 'over', 'down', 'up'].includes(p[0]) && DEPOIS.has(toks[j + 1]))) { achou.add(k); break; }
      }
    }
  }
}
function acharExpressoes(toks, achou) {
  const so = toks.filter(ehPalavra);
  for (let i = 0; i < so.length; i++) {
    const l = EXPR.get(so[i]); if (!l) continue;
    for (const { i: k, t } of l) if (!achou.has(k) && t.every((x, j) => (x === 'zzz' ? so[i + j] !== undefined : so[i + j] === x))) achou.add(k);
  }
}

/* ---------- Análise completa ---------- */
const EX = 4; // exemplos do próprio deck guardados por item
export function analisar(texto, { nome = '', progresso = () => {} } = {}) {
  const t0 = Date.now();
  const { linhas, tecnicas, colunaDeck, deck } = lerAnki(texto);
  if (!linhas.length) throw new ErroArquivo('vazio', 'Não encontramos cartas neste arquivo', 'Confira se o deck tem cartas e exporte de novo.');
  const cols = acharColunas(linhas, tecnicas);
  if (!cols) throw new ErroArquivo('ingles', 'Não encontramos inglês neste arquivo', 'O site procura cartas com inglês na frente e a tradução no verso. Confira se você exportou o deck certo.');

  const usos = new Uint32Array(PALAVRAS.length);      // em quantas cartas a família aparece
  const fora = new Map();                             // palavras fora da lista
  const gram = GRAM.map(() => ({ n: 0, ex: [] })), phr = PHRASAL.map(() => ({ n: 0, ex: [] })), exp = EXPRESSOES.map(() => ({ n: 0, ex: [] }));
  const vistos = new Map(); const decks = new Map(); const repetidos = [];
  const c = { total: linhas.length, analisadas: 0, repetidas: 0, outraLingua: 0, semIngles: 0, semTraducao: 0, cortadas: 0, ofensivas: 0, frases: 0, soltas: 0, curtas: 0 };
  let nPalavras = 0;
  const guarda = (alvo, en, pt, mostra) => { alvo.n++; if (mostra && alvo.ex.length < EX) alvo.ex.push([en.slice(0, 180), pt.slice(0, 180)]); };

  for (let i = 0; i < linhas.length; i++) {
    if (i % 500 === 0) progresso(i / linhas.length);
    const l = linhas[i];
    const cru = l[cols.en] || '', cruPt = cols.pt >= 0 ? l[cols.pt] || '' : '';
    let en = limparCampo(cru.slice(0, LIMITES.campo * 5)), pt = limparCampo(cruPt.slice(0, LIMITES.campo * 5));
    if (en.length > LIMITES.campo) { en = en.slice(0, LIMITES.campo); c.cortadas++; }
    if (!/[a-z]/i.test(en)) { c.semIngles++; continue; }
    if (pareceOutraLingua(en)) {
      if (pt && !pareceOutraLingua(pt) && pesoIdioma(pt).en > 0.5) [en, pt] = [pt, en]; // carta invertida: usa o outro lado
      else { c.outraLingua++; continue; }
    }
    const chave = en.toLowerCase().replace(/[’`]/g, "'").match(/[a-zà-öø-ÿ0-9']+/g).join(' ');
    if (vistos.has(chave)) { c.repetidas++; if (repetidos.length < 50) repetidos.push(en.slice(0, 180)); continue; }
    vistos.set(chave, 1);
    c.analisadas++;
    if (cols.pt >= 0 && !pt) c.semTraducao++;
    if (colunaDeck >= 0 && decks.size < 200) { const d = (l[colunaDeck] || '').slice(0, 120); if (d) decks.set(d, (decks.get(d) || 0) + 1); }

    const daCarta = new Set(), g = new Set(), p = new Set(), x = new Set(); let qtd = 0, ofensiva = false;
    for (const f of frases(en)) {
      const toks = palavras(f); if (!toks.length) continue;
      const cod = codificar(toks);
      for (const t of toks) {
        if (!ehPalavra(t)) continue;
        qtd++;
        if (OFENSIVAS.has(t)) { ofensiva = true; continue; }
        const k = familiaDe(t);
        if (k !== undefined) daCarta.add(k); else if (t.length > 2 && fora.size < 20000) fora.set(t, (fora.get(t) || 0) + 1);
      }
      if (toks.length > 1) {
        const tc = tipoCondicional(cod);
        for (let k = 0; k < GRAM.length; k++) { if (g.has(k)) continue; const e = GRAM[k]; if (e.condicional !== undefined ? tc === e.condicional : e.re.some((r) => r.test(cod))) g.add(k); }
        acharPhrasals(toks, p);
      }
      acharExpressoes(toks, x);
    }
    nPalavras += qtd;
    if (qtd >= 4) c.frases++; else if (qtd === 1) c.soltas++; else c.curtas++;
    if (ofensiva) c.ofensivas++;
    daCarta.forEach((k) => usos[k]++);
    g.forEach((k) => guarda(gram[k], en, pt, !ofensiva)); p.forEach((k) => guarda(phr[k], en, pt, !ofensiva)); x.forEach((k) => guarda(exp[k], en, pt, !ofensiva));
  }
  if (!c.analisadas) throw new ErroArquivo('ingles', 'Não encontramos inglês neste arquivo', 'O site procura cartas com inglês na frente e a tradução no verso. Confira se você exportou o deck certo.');

  /* vocabulário: faixas de frequência e uso coberto */
  let cob = 0, conhecidas = 0, firmes = 0;
  PALAVRAS.forEach((pl, k) => { if (usos[k]) { cob += pl.n; conhecidas++; if (usos[k] >= 3) firmes++; } });
  const faixas = FAIXAS.map((ate) => { let tem = 0; for (let k = 0; k < ate; k++) if (usos[k]) tem++; return { ate, tem, pct: (tem / ate) * 100 }; });
  const faltam = []; for (let k = 0; k < 3000; k++) if (!usos[k]) faltam.push(k);
  // cobertura que o deck teria com as próximas palavras que faltam
  const ganho = (n) => faltam.slice(0, n).reduce((s, k) => s + PALAVRAS[k].n, 0) / TOTAL_USO * 100;
  const r = {
    versao: 2, quando: new Date().toISOString(), nome: nome.slice(0, 120), deck: deck || ([...decks].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''), nDecks: decks.size,
    invertido: cols.pt >= 0 && cols.en > cols.pt, temTraducao: cols.pt >= 0,
    cartas: c, palavras: nPalavras, media: nPalavras / c.analisadas,
    vocab: { familias: conhecidas + fora.size, naLista: conhecidas, firmes, cobertura: (cob / TOTAL_USO) * 100, faixas, faltam, tem: [...usos].map((n, k) => [k, n]).filter(([k, n]) => n && k < 3000), ganho100: ganho(100), ganho300: ganho(300) },
    gramatica: gram, phrasal: phr, expressoes: exp, repetidos,
    temas: TEMAS.map((t) => ({ faltam: t.palavras.filter((w) => !usos[familiaDe(w)]) })), // assuntos do dia a dia: o que o deck ainda não tem
  };
  r.nota = pontuar(r, { ESTRUTURAS, PHRASAL, EXPRESSOES, ALVO_CARTAS });
  r.ms = Date.now() - t0;
  return r;
}
