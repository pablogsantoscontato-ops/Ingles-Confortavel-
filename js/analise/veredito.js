/* Traduz os números em frases simples. A tela e o PDF usam os mesmos textos. */
import { NIVEIS, PESOS } from './nota.js';
import { ESTRUTURAS } from '../dados/gramatica.js';
import { verTroca } from './troca.js';
import { TEMAS } from '../dados/temas.js';
import { PALAVRAS, familiaDe, palavras } from './texto.js';
const n0 = (n) => Math.round(n).toLocaleString('pt-BR');
const n1 = (n) => (Math.floor(n * 10) / 10).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const pl = (n, um, varios) => `${n0(n)} ${n === 1 ? um : varios}`;

export const PARTES = [['vocabulario', 'Vocabulário', 'vocabulario'], ['gramatica', 'Gramática', 'gramatica'], ['phrasal', 'Phrasal verbs', 'phrasal-verbs'], ['expressoes', 'Expressões', 'expressoes']];
export const sinal = (x) => (x >= 70 ? ['verde', 'Ótimo'] : x >= 40 ? ['amarelo', 'Dá para melhorar'] : ['vermelho', 'Precisa de atenção']);
export const RESPOSTA = [['vermelho', 'Ainda não'], ['amarelo', 'Em parte'], ['verde', 'Sim']];
export const nivelDe = (r) => NIVEIS.find((n) => n.id === r.nota.nivel);
export const pctCob = (r) => n1(r.vocab.cobertura);
export const fonte = (r, id) => r.fontes.find((f) => f.id === id);
/** Listas reconhecidas, do jeito que aparecem na tela e no PDF. */
export const LISTAS = [
  ['falado', 'Inglês falado (NGSL-Spoken)', 'As palavras que formam até 90% das conversas em inglês.'],
  ['geral', 'Inglês geral (NGSL)', 'O vocabulário que forma cerca de 92% dos textos comuns.'],
  ['A1', 'Nível A1, iniciante', 'CEFR-J'], ['A2', 'Nível A2, básico', 'CEFR-J'], ['B1', 'Nível B1, intermediário', 'CEFR-J'], ['B2', 'Nível B2, intermediário avançado', 'CEFR-J'],
];
const faixa = (r, ate) => r.vocab.faixas.find((f) => f.ate === ate);

export function explicarPerguntas(r) {
  const c = pctCob(r), g = r.nota;
  const t = {
    abrange: `Seu deck tem ${n0(faixa(r, 3000).tem)} das 3.000 famílias de palavras mais usadas (${n0(faixa(r, 3000).pct)}%) e ${n0(faixa(r, 1000).tem)} das 1.000 primeiras.`,
    conversa: `Ele prepara bem para ${g.prontos} das ${g.momentos.length} situações de conversa que o site confere e tem ${n0(Math.floor(fonte(r, 'falado').pct))}% das palavras mais usadas no inglês falado.`,
    entender: `De cada 100 palavras faladas, cerca de ${n0(Math.floor(r.vocab.cobertura))} estão em alguma carta sua. Com 95 ou mais, fica bem mais fácil acompanhar sem parar toda hora.`,
  };
  return g.perguntas.map((q) => ({ ...q, texto: t[q.id] }));
}

/** O que mais ajuda o deck agora, do maior ganho para o menor. */
export function prioridades(r, { PHRASAL, EXPRESSOES }) {
  const l = [], f1 = faixa(r, 1000), f3 = faixa(r, 3000), p = r.nota.partes;
  const falta1 = 1000 - f1.tem, falta3 = 3000 - f3.tem;
  const ff = fonte(r, 'falado'), nf = ff.n - ff.tem;
  if (falta1 > 60) l.push({ ganho: PESOS.vocabulario * (100 - p.vocabulario), aba: 'vocabulario', titulo: `Aprenda as ${n0(falta1)} palavras que faltam das 1.000 mais usadas`, texto: `Comece pelas 100 primeiras da lista. Só elas levam sua cobertura de ${pctCob(r)}% para ${n1(Math.min(100, r.vocab.cobertura + r.vocab.ganho100))}% das palavras faladas no dia a dia.${nf ? ` ${n0(nf)} palavras que faltam também estão na lista de inglês falado do NGSL.` : ''}` });
  else if (falta3 > 600) l.push({ ganho: PESOS.vocabulario * (100 - p.vocabulario), aba: 'vocabulario', titulo: 'Avance para as 3.000 famílias mais usadas', texto: `As 1.000 primeiras estão quase completas. Faltam ${n0(falta3)} das 3.000, e as primeiras da lista são as que mais aparecem.` });
  const ausentes = ESTRUTURAS.filter((e, i) => !r.gramatica[i].n && e.peso >= 2), fracas = ESTRUTURAS.filter((e, i) => r.gramatica[i].n && r.gramatica[i].n < 4 && e.peso === 3);
  if (ausentes.length || fracas.length > 2) l.push({ ganho: PESOS.gramatica * (100 - p.gramatica), aba: 'gramatica', titulo: ausentes.length ? `Inclua ${ausentes.length === 1 ? 'a estrutura que falta' : `as ${ausentes.length} estruturas que faltam`}` : 'Reforce as estruturas com poucas cartas', texto: `${ausentes.length ? 'Não aparecem em nenhuma carta' : 'Aparecem em menos de 4 cartas'}: ${(ausentes.length ? ausentes : fracas).slice(0, 4).map((e) => e.nome).join('; ')}${(ausentes.length || fracas.length) > 4 ? ' e outras' : ''}.` });
  const fp = PHRASAL.filter((x, i) => x.nivel === 1 && !r.phrasal[i].n);
  if (fp.length > 8) l.push({ ganho: PESOS.phrasal * (100 - p.phrasal), aba: 'phrasal-verbs', titulo: `Adicione ${fp.length} phrasal verbs essenciais`, texto: `Por exemplo: ${fp.slice(0, 5).map((x) => x.nome).join(', ')}.` });
  const fe = EXPRESSOES.filter((x, i) => !r.expressoes[i].n);
  if (fe.length > 20) l.push({ ganho: PESOS.expressoes * (100 - p.expressoes), aba: 'expressoes', titulo: 'Treine mais expressões prontas', texto: `Faltam ${fe.length}, como "${fe[0].en}" e "${fe[Math.min(12, fe.length - 1)].en}".` });
  const fr = [...r.nota.momentos].sort((a, b) => a.pct - b.pct).filter((m) => m.pct < 60);
  if (fr.length) l.push({ ganho: 1800, aba: fr[0].aba, titulo: `Prepare-se para ${fr.length === 1 ? 'uma situação' : `${fr.length} situações`} de conversa`, texto: `Seu deck ajuda pouco a: ${fr.slice(0, 3).map((m) => m.nome.charAt(0).toLowerCase() + m.nome.slice(1)).join('; ')}. Para a primeira, faltam, por exemplo: ${fr[0].faltam.slice(0, 3).map((t) => `"${t}"`).join(', ')}.` });
  const tr = verTroca(r).filter((t) => t.estado !== 'ok').sort((a, b) => a.n / a.alvo - b.n / b.alvo);
  if (tr.length > 2) l.push({ ganho: 1200, aba: 'conversa', titulo: 'Treine a troca da conversa', texto: `${tr[0].n ? 'Há poucas cartas' : 'Faltam cartas'} para: ${tr.slice(0, 3).map((t) => t.nome.toLowerCase()).join('; ')}. Use minidiálogos e fale as duas partes em voz alta.` });
  const at = assuntos(r).filter((a) => a.pct < 60);
  if (at.length) l.push({ ganho: 900, aba: 'assuntos', titulo: at.length === 1 ? `Complete o assunto "${at[0].nome}"` : `Complete ${at.length} assuntos do dia a dia`, texto: `Seu deck tem poucas palavras para falar de: ${at.slice(0, 4).map((a) => a.nome.toLowerCase()).join('; ')}${at.length > 4 ? ' e outros' : ''}.` });
  const c = r.cartas;
  if (c.soltas / c.analisadas > 0.35) l.push({ ganho: 1400, aba: null, titulo: 'Troque palavras soltas por frases', texto: `${n0((c.soltas / c.analisadas) * 100)}% das cartas têm uma palavra só. Uma frase curta ensina a palavra e a estrutura ao mesmo tempo.` });
  if (c.repetidas > Math.max(5, c.total * 0.02)) l.push({ ganho: 500, aba: null, titulo: 'Apague cartas repetidas', texto: `${pl(c.repetidas, 'carta tem', 'cartas têm')} a mesma frente em inglês de outra carta.` });
  if (r.temTraducao && c.semTraducao > c.analisadas * 0.05) l.push({ ganho: 400, aba: null, titulo: 'Complete as traduções', texto: `${pl(c.semTraducao, 'carta está', 'cartas estão')} sem tradução.` });
  return l.sort((a, b) => b.ganho - a.ganho);
}

/** Assuntos do dia a dia com a parte coberta, do mais fraco para o mais forte. */
export function assuntos(r) {
  return TEMAS.map((t, i) => { const faltam = r.temas[i].faltam, n = t.palavras.length, tem = n - faltam.length, novas = new Set(faltam.map(familiaDe));
    const frases = t.frases.map(([en, pt]) => [en, pt, familias(en).filter((k) => novas.has(k)).length]).filter((f) => f[2]).sort((a, b) => b[2] - a[2]);
    return { ...t, n, tem, pct: (tem / n) * 100, faltam, sugestoes: frases }; }).sort((a, b) => a.pct - b.pct);
}

const familias = (en) => [...new Set(palavras(en).map(familiaDe).filter((k) => k !== undefined))];
/** Cartas prontas com o que falta. Cada escolha já conta o que as anteriores ensinam, para não repetir assunto. [inglês, português, motivo] */
export function cartoesSugeridos(r, { PHRASAL }) {
  const falta = new Set(r.vocab.faltam), falado = new Set(fonte(r, 'falado').faltam.map(familiaDe)), vistas = new Set(), banco = [];
  const por = (en, pt, extra, pontos) => { if (vistas.has(en)) return; vistas.add(en); banco.push({ en, pt, extra, pontos, fam: familias(en) }); };
  ESTRUTURAS.forEach((e, i) => { if (!r.gramatica[i].n) por(e.ex, e.pt, e.nome, e.peso * 60); });
  PHRASAL.forEach((e, i) => { if (!r.phrasal[i].n) por(e.ex, e.pt, e.nome, { 1: 110, 2: 45, 3: 20 }[e.nivel]); });
  TEMAS.forEach((t) => t.frases.forEach(([en, pt]) => por(en, pt, '', 0)));
  // as mais usadas valem mais, sem deixar uma única palavra decidir tudo
  const valor = (k) => (falta.has(k) ? 30 + 120 * (1 - k / 3000) ** 2 + (falado.has(k) ? 60 : 0) : 0);
  const saida = [];
  while (saida.length < 300) {
    let m = null, v = 0; for (const b of banco) { if (b.ok) continue; const x = b.pontos + b.fam.reduce((s, k) => s + valor(k), 0); if (x > v) { v = x; m = b; } }
    if (!m) break;
    m.ok = true; const novas = m.fam.filter((k) => falta.has(k)); novas.forEach((k) => falta.delete(k));
    saida.push([m.en, m.pt, [m.extra, novas.length ? `${novas.length === 1 ? 'Palavra nova' : 'Palavras novas'}: ${novas.map((k) => PALAVRAS[k].w).join(', ')}` : ''].filter(Boolean).join('. ')]);
  }
  return saida;
}

/** O que o deck já faz bem, em até quatro frases. */
export function pontosFortes(r, { PHRASAL, EXPRESSOES }) {
  const l = [], f = [...r.vocab.faixas].reverse().find((x) => x.pct >= 80), c = r.cartas;
  if (f) l.push(`Tem ${n0(Math.floor(f.pct))}% das ${n0(f.ate)} palavras mais usadas do inglês.`);
  if (fonte(r, 'falado').pct >= 75) l.push(`Tem ${n0(Math.floor(fonte(r, 'falado').pct))}% das palavras da lista de inglês falado do NGSL.`);
  if (r.vocab.cobertura >= 90) l.push(`Cobre ${pctCob(r)}% das palavras faladas no dia a dia.`);
  if (r.nota.partes.gramatica >= 60) l.push(`Traz ${r.nota.presentes} das ${ESTRUTURAS.length} estruturas de gramática mais comuns em conversa.`);
  if (r.nota.prontos >= 5) l.push(`Prepara bem para ${r.nota.prontos} das ${r.nota.momentos.length} situações de conversa.`);
  const tp = PHRASAL.filter((_, i) => r.phrasal[i].n).length, te = EXPRESSOES.filter((_, i) => r.expressoes[i].n).length;
  if (r.nota.partes.phrasal >= 60) l.push(`Tem ${tp} dos ${PHRASAL.length} phrasal verbs mais úteis.`);
  if (r.nota.partes.expressoes >= 60) l.push(`Tem ${te} das ${EXPRESSOES.length} expressões de conversa conferidas.`);
  const ab = assuntos(r).filter((a) => a.pct >= 70).length; if (ab >= 9) l.push(`Tem palavras para conversar sobre ${ab} dos ${TEMAS.length} assuntos do dia a dia.`);
  if (c.frases / c.analisadas >= 0.7) l.push(`${n0((c.frases / c.analisadas) * 100)}% das cartas são frases, o que ensina palavra e gramática juntas.`);
  if (!c.repetidas && c.analisadas > 50) l.push('Não tem cartas repetidas.');
  if (r.temTraducao && !c.semTraducao) l.push('Todas as cartas têm tradução.');
  return l.slice(0, 4);
}
