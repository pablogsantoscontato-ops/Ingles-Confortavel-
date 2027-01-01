/* Como os números viram nota e veredito. Os pesos são uma escolha do site e estão explicados na página Sobre. */
import { conversa } from './conversa.js';
export const PESOS = { vocabulario: 40, gramatica: 25, phrasal: 15, expressoes: 20 };
export const NIVEIS = [
  { id: 'otimo', min: 75, nome: 'Ótimo', frase: 'Seu deck está ótimo. Ele cobre o que mais se usa em uma conversa de verdade: continue revisando e ajuste só os detalhes.' },
  { id: 'bom', min: 55, nome: 'Bom', frase: 'Seu deck é bom e já tem uma base forte. Faltam alguns pontos para ele cobrir a maior parte das conversas.' },
  { id: 'construcao', min: 30, nome: 'Em construção', frase: 'Seu deck está no caminho, mas ainda deixa de fora muita coisa que aparece em conversas comuns.' },
  { id: 'inicio', min: 0, nome: 'No começo', frase: 'Seu deck ainda cobre pouco do inglês do dia a dia. Comece pelas palavras e estruturas mais usadas.' },
];
const pct = (x) => Math.round(Math.max(0, Math.min(1, x)) * 1000) / 10;

export function pontuar(r, { ESTRUTURAS, PHRASAL, EXPRESSOES, ALVO_CARTAS }) {
  const f = Object.fromEntries(r.vocab.faixas.map((x) => [x.ate, x.tem]));
  const falado = r.fontes.find((x) => x.id === 'falado').pct;
  const vocabulario = pct(0.35 * (f[1000] / 1000) + 0.18 * ((f[2000] - f[1000]) / 1000) + 0.12 * ((f[3000] - f[2000]) / 1000) + 0.35 * (falado / 100)); // 35%: lista de inglês falado do NGSL
  let pg = 0, tg = 0, presentes = 0, firmes = 0;
  ESTRUTURAS.forEach((e, i) => { const n = r.gramatica[i].n, alvo = ALVO_CARTAS[e.peso]; tg += e.peso; pg += e.peso * Math.min(1, n / alvo); if (n) presentes++; if (n >= alvo) firmes++; });
  const gramatica = pct(pg / tg);
  // essenciais valem o dobro, e os menos comuns valem menos da metade
  let pp = 0, tp = 0; PHRASAL.forEach((p, i) => { const w = { 1: 2, 2: 1, 3: 0.4 }[p.nivel]; tp += w; if (r.phrasal[i].n) pp += w; });
  const phrasal = pct(pp / tp);
  const expressoes = pct(EXPRESSOES.reduce((s, e, i) => s + (r.expressoes[i].n ? 1 / e.nivel : 0), 0) / EXPRESSOES.reduce((s, e) => s + 1 / e.nivel, 0)); // as extras valem metade;
  const partes = { vocabulario, gramatica, phrasal, expressoes };
  let total = Math.round(Object.entries(PESOS).reduce((s, [k, w]) => s + partes[k] * w, 0) / 100);
  // sem as palavras mais usadas nenhum deck é "ótimo", por melhor que seja o resto
  if (r.vocab.cobertura < 90) total = Math.min(total, 74);
  const essenciaisPhr = PHRASAL.filter((p, i) => p.nivel === 1 && r.phrasal[i].n).length / PHRASAL.filter((p) => p.nivel === 1).length * 100;

  const cob = r.vocab.cobertura, t2 = f[2000] / 20, t3 = f[3000] / 30;
  const momentos = conversa(r, { ESTRUTURAS, PHRASAL, EXPRESSOES, ALVO_CARTAS }), prontos = momentos.filter((m) => m.pct >= 70).length;
  const perguntas = [
    { id: 'conversa', p: 'Ajuda a conversar com conforto?', s: cob >= 90 && falado >= 80 && gramatica >= 65 && prontos >= 7 ? 2 : cob >= 80 && gramatica >= 35 ? 1 : 0 },
    { id: 'entender', p: 'Ajuda a ver filmes e séries sem sofrer?', s: cob >= 95 ? 2 : cob >= 85 ? 1 : 0 },
    { id: 'abrange', p: 'Abrange boa parte do inglês mais usado?', s: t3 >= 70 ? 2 : t2 >= 50 ? 1 : 0 },
  ];
  return { total, nivel: NIVEIS.find((n) => total >= n.min).id, partes, presentes, firmes, essenciaisPhr: Math.round(essenciaisPhr), perguntas, momentos, prontos };
}
