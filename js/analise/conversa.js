/* O que o deck ajuda a fazer em uma conversa de verdade. Junta estruturas, expressões e phrasal verbs por situação, não por tema de livro. */
export const MOMENTOS = [
  ['comecar', 'Começar e encerrar uma conversa', 'abrir', 'to-be perguntas-wh'],
  ['perguntar', 'Fazer perguntas e mostrar interesse', null, 'perguntas-sim-nao perguntas-wh perguntas-how indiretas there-is tag'],
  ['reagir', 'Reagir ao que a pessoa conta', 'reagir', 'deducao so-such'],
  ['tempo', 'Ganhar tempo e pedir para repetir', 'tempo', 'could negativas'],
  ['pedir', 'Pedir, oferecer e agradecer', 'pedir', 'can could would pedidos'],
  ['opinar', 'Dar sua opinião e concordar ou não', 'opinar', 'should comparativo causa would'],
  ['contar', 'Contar algo que aconteceu', null, 'simple-past to-be-passado past-continuous present-perfect relato tempo used-to quando'],
  ['planos', 'Falar de planos e combinar algo', null, 'going-to will present-continuous might cond-1 quando obrigacao'],
  ['rotina', 'Falar da sua vida e da rotina', 'rotina', 'simple-present frequencia infinitivo quantidade'],
  ['informal', 'Acompanhar a fala rápida e informal', 'informal', null],
].map(([id, nome, sit, gram]) => ({ id, nome, sit, gram: gram ? gram.split(' ') : [] }));

/** [{ id, nome, pct, faltam: [nomes], aba }] na ordem dos momentos. */
export function conversa(r, { ESTRUTURAS, PHRASAL, EXPRESSOES, ALVO_CARTAS }) {
  return MOMENTOS.map((m) => {
    const notas = [], faltam = [];
    const g = ESTRUTURAS.map((e, i) => [e, r.gramatica[i].n]).filter(([e]) => m.gram.includes(e.id));
    if (g.length) { notas.push(g.reduce((s, [e, n]) => s + (n >= ALVO_CARTAS[e.peso] ? 1 : n ? 0.6 : 0), 0) / g.length); g.forEach(([e, n]) => { if (!n) faltam.push(e.nome); }); }
    if (m.sit) { const x = EXPRESSOES.map((e, i) => [e, r.expressoes[i].n]).filter(([e]) => e.sit === m.sit && e.nivel === 1); notas.push(x.filter(([, n]) => n).length / x.length); x.forEach(([e, n]) => { if (!n) faltam.push(e.en); }); }
    if (m.id === 'informal') { const p = PHRASAL.map((e, i) => [e, r.phrasal[i].n]).filter(([e]) => e.nivel === 1); notas.push(p.filter(([, n]) => n).length / p.length); p.forEach(([e, n]) => { if (!n) faltam.push(e.nome); }); }
    return { id: m.id, nome: m.nome, pct: Math.round((notas.reduce((a, b) => a + b, 0) / notas.length) * 100), faltam: faltam.slice(0, 12), aba: m.sit ? 'expressoes' : 'gramatica' };
  });
}
