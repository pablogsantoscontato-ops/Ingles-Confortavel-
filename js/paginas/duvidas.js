import { CATEGORIAS, PERGUNTAS } from '../conteudo/duvidas.js';
import { criarBusca, itemSanfona, destacar } from '../busca.js';
import { $ } from '../ui.js';

export function montar(el) {
  const nome = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c.nome]));
  el.innerHTML = '<div class="cab-pagina entra"><div><h1>Dúvidas</h1><p class="sub">Como enviar seu deck, ler o resultado e melhorar suas cartas. Para saber de onde vêm os números, veja <a href="#sobre">Sobre</a> e <a href="#fontes">Fontes</a>.</p></div></div><div id="busca"></div>';
  criarBusca($('#busca', el), {
    itens: PERGUNTAS, categorias: CATEGORIAS, porPagina: 30, placeholder: 'Pesquise uma dúvida', sugestoes: ['exportar', 'nota', 'limite', 'celular'],
    textoDe: (q) => `${q.p} ${q.r.join(' ')} ${nome[q.cat]}`,
    renderItem: (q, termos) => itemSanfona({ id: q.id, titulo: q.p, rotuloCat: nome[q.cat], termos, corpo: (box, t) => q.r.forEach((x) => { const p = document.createElement('p'); destacar(p, x, t); box.appendChild(p); }) }),
  });
}
