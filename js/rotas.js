/* Páginas do menu e as abas do resultado (cada uma com seu endereço). */
export const PAGINAS = [
  { id: 'analisar', titulo: 'Analisar deck', curto: 'Analisar', icone: 'upload', grupo: 'Seu deck' },
  { id: 'resultado', titulo: 'Resultado', curto: 'Resultado', icone: 'estatisticas', grupo: 'Seu deck' },
  { id: 'duvidas', titulo: 'Dúvidas', curto: 'Dúvidas', icone: 'perguntas', grupo: 'Sobre o site' },
  { id: 'sobre', titulo: 'Sobre', curto: 'Sobre', icone: 'sobre', grupo: 'Sobre o site' },
  { id: 'fontes', titulo: 'Fontes e referências', curto: 'Fontes', icone: 'livro', grupo: 'Sobre o site' },
  { id: 'termos', titulo: 'Termos e privacidade', curto: 'Termos', icone: 'escudo', grupo: 'Sobre o site' },
  { id: 'config', titulo: 'Configurações', curto: 'Ajustes', icone: 'config', grupo: 'Preferências' },
];
export const ABAS = [['resultado', 'Resumo'], ['vocabulario', 'Vocabulário'], ['gramatica', 'Gramática'], ['phrasal-verbs', 'Phrasal verbs'], ['expressoes', 'Expressões'], ['conversa', 'Conversa'], ['assuntos', 'Assuntos'], ['minhas-cartas', 'Minhas cartas'], ['revisar', 'Revisar cartas'], ['melhorar', 'O que melhorar']];
export function lerRota() {
  const h = location.hash.slice(1);
  if (ABAS.some(([id]) => id === h)) return { id: 'resultado', aba: h };
  return { id: PAGINAS.some((p) => p.id === h) ? h : 'analisar' };
}
