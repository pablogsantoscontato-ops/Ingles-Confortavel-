/* Liga a página ao worker: manda o arquivo, recebe o progresso e o resultado, e cancela se passar do tempo. */
import { conferirArquivo, LIMITES, ErroArquivo } from './arquivo.js';


let trabalhando = null;
export function cancelar() { trabalhando?.terminate(); trabalhando = null; }

function rodar(dados, transferir, progresso) {
  cancelar();
  return new Promise((ok, falha) => {
    const w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); trabalhando = w;
    const fim = (f, x) => { clearTimeout(t); w.terminate(); if (trabalhando === w) trabalhando = null; f(x); };
    const t = setTimeout(() => fim(falha, new ErroArquivo('tempo', 'A análise demorou demais e foi cancelada', 'Tente com um deck menor ou em um computador.')), LIMITES.tempoMs);
    w.onerror = () => fim(falha, new ErroArquivo('worker', 'Não foi possível iniciar a análise', 'Recarregue a página. Se continuar, atualize o navegador.'));
    w.onmessage = ({ data }) => {
      if (data.pronto) w.postMessage(dados, transferir);
      else if (data.progresso !== undefined) progresso(data.progresso);
      else if (data.erro) fim(falha, new ErroArquivo(data.erro.codigo, data.erro.titulo, data.erro.texto));
      else if (data.ok) fim(ok, data.ok);
    };
  });
}
export async function analisarArquivo(arquivo, progresso) {
  conferirArquivo(arquivo);
  let buffer; try { buffer = await arquivo.arrayBuffer(); } catch { throw new ErroArquivo('leitura', 'O navegador não conseguiu ler o arquivo', 'Se ele está na nuvem, baixe para o aparelho e tente de novo.'); }
  return rodar({ buffer, nome: arquivo.name }, [buffer], progresso);
}
export const analisarTexto = (texto, nome, progresso) => rodar({ texto, nome }, [], progresso);
