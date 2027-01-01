/* A análise roda aqui, fora da tela: a página não trava e o site pode cancelar se demorar demais. */
import { analisar } from './motor.js';
import { decodificar } from './arquivo.js';
self.onmessage = (e) => {
  const { buffer, texto, nome } = e.data;
  try {
    self.postMessage({ ok: analisar(texto ?? decodificar(buffer), { nome, progresso: (p) => self.postMessage({ progresso: p }) }) });
  } catch (x) {
    self.postMessage({ erro: { codigo: x.codigo || 'interno', titulo: x.titulo || 'Não foi possível analisar este arquivo', texto: x.texto || 'Exporte o deck de novo no Anki e tente mais uma vez.' } });
  }
};
self.postMessage({ pronto: true });
