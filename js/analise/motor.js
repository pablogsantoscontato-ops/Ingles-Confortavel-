/* O motor da análise. Recebe as linhas do arquivo e devolve o resultado completo, só com regras e listas (sem IA e sem internet). */
import { PALAVRAS, TOTAL_USO, familiaDe, verboBase, limparCampo, frases, palavras, ehPalavra, codificar } from './texto.js';
import { compilar, tipoCondicional } from './padroes.js';
import { lerAnki, LIMITES, ErroArquivo } from './arquivo.js';
import { ESTRUTURAS } from '../dados/gramatica.js';
import { PHRASAL_TXT } from '../dados/phrasal.js';
import { EXPRESSOES_TXT, EXPRESSOES_EXTRA_TXT } from '../dados/expressoes.js';
import { OFENSIVAS } from '../dados/ofensivas.js';
import { TEMAS } from '../dados/temas.js';
import { NGSL_FALADO, NGSL, CEFR } from '../dados/fontes.js';
import { PARECIDAS_TXT } from '../dados/parecidas.js';
import { criarBuscador, criarParecidas, limpa } from './trechos.js';
import { SENTIDOS_TXT } from '../dados/sentidos.js';
import { conferirIngles, conferirPortugues, semAcento } from './escrita.js';
import { MARCA } from './pesquisa.js';
import { TROCA, lerTroca, bitTroca, novoFormato, contarFormato } from './troca.js';
import { pontuar } from './nota.js';

export const PHRASAL = PHRASAL_TXT.split('\n').map((l) => { const [v, p, s, n, sig, ex, pt] = l.split('|'); return { v, p: p.split(' '), sep: s === 's', nivel: +n, nome: `${v} ${p}`, sig, ex, pt }; });
const nomeDe = (v) => limpa(v).replace(/ _$/, '...').replace(' _ ', ' someone ');
export const EXPRESSOES = [EXPRESSOES_TXT, EXPRESSOES_EXTRA_TXT].flatMap((t, k) => t.split('\n').map((l) => { const [sit, en, pt] = l.split('|'), variacoes = en.split(';'), nome = variacoes.map(nomeDe); return { sit, en: nome[0], variacoes, nome, pt, nivel: k + 1 }; }));
/** Pares parecidos com sentidos diferentes: [{ grupo, nome, lados: [{ nome, sig, ex, pt }] }] */
export const PARECIDAS = [], GRUPOS_PARECIDAS = [];
PARECIDAS_TXT.split('\n').forEach((l) => {
  if (l[0] === '#') GRUPOS_PARECIDAS.push(l.slice(1).split('|'));
  else if (l.startsWith('= ')) PARECIDAS.push({ grupo: GRUPOS_PARECIDAS.at(-1)[0], nome: l.slice(2), lados: [] });
  else { const p = l.split('|'); PARECIDAS.at(-1).lados.push({ nome: p[0], sig: p[1], padroes: p.slice(2, -2).join('|').split(';'), ex: p.at(-2), pt: p.at(-1) }); }
});
/** Palavras com mais de um sentido: [{ w, formas, sentidos: [{ nome, re, ex, pt }] }] */
export const SENTIDOS = [];
SENTIDOS_TXT.split('\n').forEach((l) => {
  if (l[0] === '#') { const [w, f] = l.slice(1).split('|'); SENTIDOS.push({ w, formas: f.split(' '), sentidos: [] }); return; }
  const [nome, ini, ex, pt] = l.split('|'); SENTIDOS.at(-1).sentidos.push({ nome, re: new RegExp(`(?<![a-z])(?:${ini.split(',').map((x) => (x.endsWith('.') ? `${x.slice(0, -1)}(?![a-z])` : x)).join('|')})`), ex, pt });
});
const FORMA_SENTIDO = new Map(); SENTIDOS.forEach((s, i) => s.formas.forEach((f) => FORMA_SENTIDO.set(f, i)));
export const FAIXAS = [100, 500, 1000, 2000, 3000, 5000];
export const ALVO_CARTAS = { 3: 8, 2: 4, 1: 2 }; // cartas para considerar a estrutura bem treinada, por peso

/** Listas de pesquisadores. Cada uma confere, palavra por palavra, o que o deck tem. */
export const FONTES = [['falado', NGSL_FALADO], ['geral', NGSL], ...Object.entries(CEFR)].map(([id, t]) => ({ id, palavras: t.split(' ') }));

const GRAM = ESTRUTURAS.map((e) => ({ ...e, re: (e.padroes || []).map(compilar) }));
const PORVERBO = new Map();
PHRASAL.forEach((p, i) => { if (!PORVERBO.has(p.v)) PORVERBO.set(p.v, []); PORVERBO.get(p.v).push(i); });
for (const l of PORVERBO.values()) l.sort((a, b) => PHRASAL[b].p.length - PHRASAL[a].p.length);
const BUSCA = criarBuscador(EXPRESSOES.map((e) => e.variacoes));
const LADOS = PARECIDAS.flatMap((p, i) => p.lados.map((l, j) => ({ i, j, re: l.padroes.map(compilar) })));

/* ---------- Qual coluna é inglês e qual é português ---------- */
const EN = new Set("the to and of is you that it i for on with this are not my have what do she he they was were your we be will can how there don't i'm it's isn't didn't".split(' '));
const PT = new Set('que não uma para com você eu é um os em está estou ele ela isso muito mas por seu sua minha meu na no da do nao voce tambem entao foi são vou tem quando como mais ao das dos pra nós eles'.split(' '));
const ptCerto = new Set('que não uma para com você eu é um em está estou ele ela isso muito mas seu sua minha meu foi são vou tem quando pra nós eles esta este essa esse de nao voce tambem entao estao sao ja'.split(' '));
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

/** Frases em inglês nos outros campos da nota (exemplos, verso em inglês), para nada do deck ficar de fora. */
function inglesEmOutros(l, cols, tecnicas, en) {
  const saida = [];
  for (let c = 0; c < l.length && c < LIMITES.colunas; c++) {
    if (c === cols.en || tecnicas.has(c) || !l[c]) continue;
    const t = limparCampo(l[c].slice(0, LIMITES.campo * 5)).slice(0, LIMITES.campo); if (!t || t === en) continue;
    for (const f of frases(t)) { const p = brutas(f); if (p.length < 3 || /[ãõçáéíóúâêô]/i.test(f)) continue; let a = 0, b = 0; for (const w of p) { if (EN.has(w)) a++; if (PT.has(w) || ptCerto.has(w)) b++; } if (a >= 2 && a > b * 2) saida.push(f); }
  }
  return saida;
}

/* ---------- Phrasal verbs ---------- */
const NO_MEIO = new Set('it them him her me us you that this these those the a an my your his our their some all everything something someone one yourself myself'.split(' '));
const CORTA = new Set('to and but or so if when because that what who for of in at with from into i he she we they is are was were not will can do does did have has had never up down out off back away on over'.split(' '));
const DEPOIS = new Set('the a an my your his her our their this that these those top'.split(' '));
// entre o verbo e a partícula: "listen carefully to", "think a lot about", "come right back"
const ADVERBIO = new Set('right just so much a lot more all even really back very straight always only too long still'.split(' '));
const PODE_ADV = new Set('about to for at on after back with like around forward'.split(' '));
const NAO_OBJETO = new Set('right left straight all just really very so too there here then now again home even only also always'.split(' '));
const FECHA_OBJ = new Set('please and but or so when if because before after for now then again today tonight yet already to with at in from later tomorrow yesterday until by first right'.split(' '));
// sentido literal, de lugar: "ran into the house", "look out the window", "go on the trip"
const LUGAR = {
  'run into': /^(?:house|room|building|store|street|kitchen|woods|bathroom|school|water|garage|yard|park)$/, 'run out of': /^(?:house|room|building|store|kitchen|bathroom|school|class|office|car)$/,
  'look out': /^(?:window|door)$/, 'go on': /^(?:trip|vacation|date|diet|cruise|tour|hike|walk|ride|strike|bus|train|internet|stage)$/,
};
const literal = (nome, toks, j) => { const re = LUGAR[nome]; if (!re) return false; const k = ehPalavra(toks[j] || ',') && /^(?:a|an|the|my|your|his|her|our|their|of)$/.test(toks[j]) ? j + 1 : j; return re.test(toks[k] || '') || (nome === 'go on' && /^(?:vacation|strike)$/.test(toks[j] || '')); };
function acharPhrasals(toks, achou) {
  for (let i = 0; i < toks.length - 1; i++) {
    const t = toks[i]; if (!ehPalavra(t)) continue;
    const lista = PORVERBO.get(verboBase(t)) || PORVERBO.get(t); if (!lista) continue;
    for (const k of lista) {
      const { p, sep, v } = PHRASAL[k];
      if (p.every((x, j) => toks[i + 1 + j] === x)) {
        const dep = toks[i + 1 + p.length];
        if (v === 'get' && p[0] === 'over' && (dep === 'here' || dep === 'there')) continue;
        if (v === 'get' && p[0] === 'to' && p.length === 1 && t === 'got' && ['have', 'has', 'had'].includes(toks[i - 1])) continue; // "I've got to go" é obrigação
        if (literal(`${v} ${p.join(' ')}`, toks, i + 1 + p.length)) continue;
        if (v === 'go' && p.length === 1 && p[0] === 'by' && (dep === 'car' || dep === 'bus' || dep === 'train')) continue;
        achou.add(k);
        if (v === 'get' && p.join(' ') === 'out of') continue; // "get out of here" também é "get out"
        break;
      }
      // advérbio no meio
      if (!sep && PODE_ADV.has(p[0]) && !['go', 'get', 'come', 'turn', 'stand', 'fall', 'keep'].includes(v)) {
        let j = i + 1; while (j <= i + 3 && ehPalavra(toks[j] || ',') && (ADVERBIO.has(toks[j]) || /^[a-z]{3,}ly$/.test(toks[j])) && toks[j] !== p[0]) j++;
        if (j > i + 1 && p.every((x, m) => toks[j + m] === x)) { achou.add(k); continue; }
      }
      // objeto no meio: "turn the TV off", "pick John up"
      if (sep && i + 2 < toks.length && ehPalavra(toks[i + 1])) {
        const certo = NO_MEIO.has(toks[i + 1]); if (!certo && (CORTA.has(toks[i + 1]) || NAO_OBJETO.has(toks[i + 1]))) continue;
        let j = i + 2; const max = i + (certo ? 7 : 4);
        while (j < toks.length && j < max && ehPalavra(toks[j]) && toks[j] !== p[0] && !CORTA.has(toks[j])) j++;
        const dep = toks[j + p.length];
        if (v === 'let' && toks[i + 1] === 'us' && j > i + 2) continue; // "let's keep in touch"
        if (!p.every((z, m) => toks[j + m] === z) || (p.length === 1 && ['on', 'in', 'off', 'over', 'down', 'up'].includes(p[0]) && DEPOIS.has(dep))) continue;
        if (certo || dep === undefined || !ehPalavra(dep) || FECHA_OBJ.has(dep)) { achou.add(k); break; }
      }
    }
  }
}

const chaveDe = (t) => (t.toLowerCase().replace(/[’`]/g, "'").match(/[a-zà-öø-ÿ0-9']+/g) || []).join(' ');
const LEVES = new Set('a an the just really very so please well oh hey'.split(' '));
const igualar = (t) => semAcento(t.toLowerCase()).replace(/[^a-z0-9]+/g, ' ').trim();
/** Junta o mesmo problema de escrita em um item só, com a conta e um exemplo. */
function anotar(mapa, achados, frase) { const ja = new Set(); for (const [de, para] of achados) { const k = `${de}|${para}`; if (ja.has(k)) continue; ja.add(k); const x = mapa.get(k); if (x) x.n++; else if (mapa.size < 400) mapa.set(k, { de, para, n: 1, ex: frase.slice(0, 180) }); } }

const porUso = (m) => [...m.values()].sort((a, b) => b.n - a.n).slice(0, 150);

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
  const gram = GRAM.map(() => ({ n: 0, ex: [] })), phr = PHRASAL.map(() => ({ n: 0, ex: [] })), exp = EXPRESSOES.map(() => ({ n: 0, ex: [] })), par = PARECIDAS.map((q) => q.lados.map(() => ({ n: 0, ex: [] })));
  const todas = [];                                   // cada carta, para pesquisar depois: [inglês, português, gramática, phrasal verbs, expressões, marcas]
  const lidas = [];                                   // frases já lidas, para a segunda conferência
  const vistos = new Map(), porChave = new Map(); const decks = new Map(); const repetidos = [];
  const rev = { outra: [], nOutra: 0, quase: [], nQuase: 0, ingles: new Map(), portugues: new Map() }, quases = new Map(), fichaQuase = new Map(), traducoes = new Map();
  const sen = SENTIDOS.map((s) => ({ n: 0, tem: s.sentidos.map(() => 0), ex: s.sentidos.map(() => null) }));
  const c = { total: linhas.length, analisadas: 0, repetidas: 0, outraLingua: 0, semIngles: 0, semTraducao: 0, cortadas: 0, ofensivas: 0, frases: 0, soltas: 0, curtas: 0 };
  const troca = TROCA.map(() => ({ n: 0, ex: [] })), formato = novoFormato();
  let nPalavras = 0;
  const guarda = (alvo, en, pt, mostra) => { alvo.n++; if (mostra && alvo.ex.length < EX) alvo.ex.push([en.slice(0, 180), pt.slice(0, 180)]); };

  for (let i = 0; i < linhas.length; i++) {
    if (i % 500 === 0) progresso(i / linhas.length);
    const l = linhas[i];
    if (l.some((x) => x && /\[sound:|<audio\b/i.test(x))) formato.audio++;
    const cru = l[cols.en] || '', cruPt = cols.pt >= 0 ? l[cols.pt] || '' : '';
    let en = limparCampo(cru.slice(0, LIMITES.campo * 5)), pt = limparCampo(cruPt.slice(0, LIMITES.campo * 5));
    if (en.length > LIMITES.campo) { en = en.slice(0, LIMITES.campo); c.cortadas++; }
    if (!/[a-z]/i.test(en)) { c.semIngles++; continue; }
    if (pareceOutraLingua(en)) {
      if (pt && !pareceOutraLingua(pt) && pesoIdioma(pt).en > 0.5) [en, pt] = [pt, en]; // carta invertida: usa o outro lado
      else { c.outraLingua++; continue; }
    }
    const chave = chaveDe(en);
    const ptN = igualar(pt);
    if (vistos.has(chave)) {
      const igual = porChave.get(chave); todas.push([en.slice(0, 500), pt.slice(0, 500), igual[2], igual[3], igual[4], igual[5] & ~(MARCA.semTraducao | MARCA.escrita) | (pt ? 0 : cols.pt >= 0 ? MARCA.semTraducao : 0) | (ptN && ptN !== igualar(vistos.get(chave)) ? MARCA.outroSentido : MARCA.repetida)]);
      if (todas.at(-1)[5] & MARCA.outroSentido) igual[5] |= MARCA.outroSentido; else igual[5] |= MARCA.repetida;
      c.repetidas++; const a = vistos.get(chave), curta = [en.slice(0, 180), a.slice(0, 180), pt.slice(0, 180)];
      // mesma frente e tradução diferente: pode ser outro sentido, não uma repetição à toa
      if (ptN && ptN !== igualar(a)) { rev.nOutra++; if (rev.outra.length < 60) rev.outra.push(curta); } else if (repetidos.length < 60) repetidos.push(curta[0]);
      continue;
    }
    vistos.set(chave, pt);
    const quase = palavras(en).filter((t) => ehPalavra(t) && !LEVES.has(t)).join(' ');
    const jaQuase = quase && quases.has(quase); // já aparece em "quase iguais"
    if (quase) { const a = quases.get(quase); if (a) { rev.nQuase++; if (rev.quase.length < 60) rev.quase.push([a, en.slice(0, 180), pt.slice(0, 180)]); } else quases.set(quase, en.slice(0, 180)); }
    const errosEn = conferirIngles(en), errosPt = pt && pareceOutraLingua(pt) && pesoIdioma(pt).en < brutas(pt).length * 0.3 + 1 ? conferirPortugues(pt) : [];
    if (ptN) { const a = traducoes.get(ptN); if (a) { if (a.length < 5 && !jaQuase) a.push(en.slice(0, 180)); } else traducoes.set(ptN, [en.slice(0, 180)]); }
    anotar(rev.ingles, errosEn, en); anotar(rev.portugues, errosPt, pt);
    c.analisadas++;
    if (cols.pt >= 0 && !pt) c.semTraducao++;
    if (colunaDeck >= 0 && decks.size < 200) { const d = (l[colunaDeck] || '').slice(0, 120); if (d) decks.set(d, (decks.get(d) || 0) + 1); }

    const daCarta = new Set(), g = new Set(), p = new Set(), x = new Set(), y = new Set(); let qtd = 0, ofensiva = false;
    for (const f of [...frases(en), ...inglesEmOutros(l, cols, tecnicas, en)]) {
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
      BUSCA.achar(toks, x);
      LADOS.forEach((d, k) => { if (!y.has(k) && d.re.some((q) => q.test(cod))) y.add(k); });
      if (!ofensiva && toks.length > 1) lidas.push([toks, en.slice(0, 180), pt.slice(0, 180)]);
    }
    if (pt) { let pn = null; for (const w of new Set(palavras(en))) { const i = FORMA_SENTIDO.get(w); if (i === undefined) continue; pn ??= semAcento(pt.toLowerCase()); sen[i].n++; SENTIDOS[i].sentidos.forEach((s, j) => { if (s.re.test(pn)) { sen[i].tem[j]++; if (!ofensiva) sen[i].ex[j] ??= [en.slice(0, 180), pt.slice(0, 180)]; } }); } }
    nPalavras += qtd;
    if (qtd >= 4) c.frases++; else if (qtd === 1) c.soltas++; else c.curtas++;
    if (ofensiva) c.ofensivas++;
    const bitsTroca = lerTroca(en); contarFormato(formato, en); troca.forEach((t, k) => { if (bitsTroca & bitTroca(k)) guarda(t, en, pt, !ofensiva); });
    const ficha = [en.slice(0, 500), pt.slice(0, 500), [...g], [...p], [...x], (qtd >= 4 ? MARCA.frase : 0) | (en.includes('?') ? MARCA.pergunta : 0) | (qtd === 1 ? MARCA.solta : 0) | (cols.pt >= 0 && !pt ? MARCA.semTraducao : 0) | (errosEn.length + errosPt.length ? MARCA.escrita : 0) | (jaQuase ? MARCA.quase : 0) | bitsTroca];
    todas.push(ficha); porChave.set(chave, ficha); if (jaQuase && fichaQuase.has(quase)) fichaQuase.get(quase)[5] |= MARCA.quase; else if (quase) fichaQuase.set(quase, ficha);
    daCarta.forEach((k) => usos[k]++);
    g.forEach((k) => guarda(gram[k], en, pt, !ofensiva)); p.forEach((k) => guarda(phr[k], en, pt, !ofensiva)); x.forEach((k) => guarda(exp[k], en, pt, !ofensiva));
    y.forEach((k) => guarda(par[LADOS[k].i][LADOS[k].j], en, pt, !ofensiva && par[LADOS[k].i][LADOS[k].j].ex.length < 2));
  }
  if (!c.analisadas) throw new ErroArquivo('ingles', 'Não encontramos inglês neste arquivo', 'O site procura cartas com inglês na frente e a tradução no verso. Confira se você exportou o deck certo.');

  /* segunda conferência: antes de dizer que uma expressão falta, procura a carta mais parecida */
  const semExp = new Set(exp.flatMap((e, k) => (e.n ? [] : [k])));
  if (semExp.size) { const perto = criarParecidas(BUSCA, semExp); for (const [toks, en, pt] of lidas) for (const k of perto(toks)) if (!exp[k].perto) exp[k].perto = [en, pt]; }

  /* vocabulário: faixas de frequência e uso coberto */
  let cob = 0, conhecidas = 0, firmes = 0;
  PALAVRAS.forEach((pl, k) => { if (usos[k]) { cob += pl.n; conhecidas++; if (usos[k] >= 3) firmes++; } });
  const faixas = FAIXAS.map((ate) => { let tem = 0; for (let k = 0; k < ate; k++) if (usos[k]) tem++; return { ate, tem, pct: (tem / ate) * 100 }; });
  const faltam = []; for (let k = 0; k < 3000; k++) if (!usos[k]) faltam.push(k);
  // cobertura que o deck teria com as próximas palavras que faltam
  const ganho = (n) => faltam.slice(0, n).reduce((s, k) => s + PALAVRAS[k].n, 0) / TOTAL_USO * 100;
  const uso = [...usos.subarray(0, 5000)];
  const r = {
    versao: 8, quando: new Date().toISOString(), nome: limparCampo(nome).slice(0, 120), deck: limparCampo(deck) || limparCampo([...decks].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''), nDecks: decks.size,
    invertido: cols.pt >= 0 && cols.en > cols.pt, temTraducao: cols.pt >= 0,
    cartas: c, palavras: nPalavras, media: nPalavras / c.analisadas,
    vocab: { uso, familias: conhecidas + fora.size, naLista: conhecidas, firmes, cobertura: (cob / TOTAL_USO) * 100, faixas, faltam, tem: [...usos].map((n, k) => [k, n]).filter(([k, n]) => n && k < 3000), ganho100: ganho(100), ganho300: ganho(300) },
    gramatica: gram, phrasal: phr, formato,
    troca: troca.map((t, k) => ({ ...t, sug: TROCA[k].ex.flatMap(([f], j) => (vistos.has(chaveDe(f)) ? [] : [j])) })), // só sugere frase que ainda não está no deck
    expressoes: exp, parecidas: par, sentidos: sen, repetidos,
    revisar: { outra: rev.outra, nOutra: rev.nOutra, quase: rev.quase, nQuase: rev.nQuase, mesma: [...traducoes].filter(([, l]) => l.length > 1).slice(0, 80).map(([, l]) => l), ingles: porUso(rev.ingles), portugues: porUso(rev.portugues) },
    fontes: FONTES.map(({ id, palavras: l }) => { const falta = l.filter((w) => { const k = familiaDe(w); return k === undefined ? !fora.has(w) : !usos[k]; }); return { id, n: l.length, tem: l.length - falta.length, pct: (1 - falta.length / l.length) * 100, faltam: falta.slice(0, 800) }; }),
    temas: TEMAS.map((t) => ({ faltam: t.palavras.filter((w) => !usos[familiaDe(w)]) })), // assuntos do dia a dia: o que o deck ainda não tem
  };
  r.nota = pontuar(r, { ESTRUTURAS, PHRASAL, EXPRESSOES, ALVO_CARTAS });
  r.todas = todas;
  r.ms = Date.now() - t0;
  return r;
}
