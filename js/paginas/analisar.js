/* Página inicial: enviar o arquivo e iniciar a análise. */
import { icone } from '../icones.js';
import { $, aviso, esc, num } from '../ui.js';
import { LIMITES } from '../analise/arquivo.js';
import { analisarArquivo, analisarTexto, cancelar } from '../analise/cliente.js';
import { resultado, salvarResultado } from '../armazenamento.js';
import { escolhas, ligarEscolhas } from './escolhas.js';
import { mapa, legenda, niveisDe } from '../mapa.js';

let desenho = null, vez = 0;
/* Ilustração da página inicial: um deck imaginário em que palavras mais usadas têm mais chance de aparecer. */
function ilustracao() {
  let s = 7; const sorte = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Uint8Array.from({ length: 2000 }, (_, i) => { const c = 0.97 * Math.exp(-i / 900); return sorte() < c * 0.8 ? 2 : sorte() < c * 0.75 ? 1 : 0; });
}
const CHECA = [
  ['conversa', 'Situações de conversa', 'Se o deck ajuda você a puxar assunto, ganhar tempo, contar algo, opinar e combinar planos.'],
  ['livro', 'Palavras mais usadas', 'Quantas das 100, 500, 1.000, 2.000, 3.000 e 5.000 famílias de palavras mais faladas estão nas suas cartas.'],
  ['pecas', 'Gramática de conversa', 'Tempos verbais, perguntas, condicionais, modais e as estruturas que mais aparecem na vida real.'],
  ['reiniciar', 'Phrasal verbs', 'Os mais comuns em conversa, até quando o objeto fica no meio, como em "turn it off".'],
  ['check', 'Expressões prontas', 'O que se usa para cumprimentar, reagir, pedir, ganhar tempo e dar opinião.'],
  ['cartas', 'Assuntos do dia a dia', 'Se as cartas têm palavras para falar de comida, viagem, trabalho, saúde e outros temas.'],
  ['perguntas', 'Detalhes que mudam o sentido', 'Palavras parecidas, sentidos duplos, cartas repetidas, acentos e escrita. Você escolhe o que quer conferir.'],
  ['busca', 'Pesquisa nas suas cartas', 'Ache qualquer palavra do seu deck e filtre por gramática, phrasal verb, expressão ou assunto.'],
  ['dicas', 'Sugestões para o seu deck', 'O que melhorar primeiro e cartas prontas, com tradução, para baixar e importar no Anki.'],
];
const ETAPAS = [[0, 'Lendo as cartas'], [0.25, 'Procurando as palavras mais usadas'], [0.5, 'Checando gramática e phrasal verbs'], [0.75, 'Procurando expressões'], [0.97, 'Montando seu resultado']];

export function montar(el) {
  const salvo = resultado();
  el.innerHTML = `
  <section class="inicio">
    <div class="inicio-texto entra">
      <h1>Seu deck do Anki prepara você para uma conversa de verdade?</h1>
      <p class="sub">Veja se suas cartas ajudam você a conversar com conforto e a entender sem sofrer, no dia a dia e também em filmes e séries. O site mostra o que falta e o que melhorar primeiro. É grátis e sem cadastro.</p>
      <div class="solta" id="solta">
        <div class="solta-espera">
          <span class="solta-ic">${icone('cartas')}</span>
          <p class="solta-tit"><b>Arraste o arquivo do seu deck para cá</b></p>
          <label class="btn btn-primario btn-grande" for="arquivo">${icone('upload')} Escolher arquivo</label>
          <input class="sr" type="file" id="arquivo" accept=".txt,.tsv,.csv,text/plain,text/csv,text/tab-separated-values">
          <p class="solta-lim">Arquivo .txt, .tsv ou .csv, com até ${num(LIMITES.cartas)} cartas e ${LIMITES.bytes / 1048576} MB. Inglês na frente ou no verso.</p>
        </div>
        <div class="solta-anda" hidden>
          <div class="baralho" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <p class="solta-tit" role="status"><b id="etapa"></b></p>
          <div class="barra"><div class="barra-valor" id="anda-barra"></div></div>
          <button type="button" class="btn btn-fantasma btn-peq" id="cancelar">Cancelar</button>
        </div>
        <div class="solta-erro" role="alert" hidden></div>
      </div>
      ${escolhas('Conferir também nas suas cartas')}
      <p class="privado">${icone('escudo')}<span>Seu arquivo é lido aqui no seu aparelho e não é enviado para lugar nenhum.</span></p>
      <div class="inicio-acoes">${salvo ? `<a class="btn btn-sec" href="#resultado">${icone('estatisticas')} Ver meu último resultado</a>` : ''}<button type="button" class="btn btn-fantasma" id="exemplo">${icone('play')} Ver com um deck de exemplo</button></div>
    </div>
    <figure class="inicio-mapa entra">
      <figcaption><b>${salvo ? `As 3.000 palavras mais usadas no seu deck` : 'Cada quadrinho é uma família de palavras'}</b><span>${salvo ? esc(salvo.deck || salvo.nome || 'Último resultado') : 'Da mais falada para a menos falada. Ilustração: envie seu deck para ver o seu mapa.'}</span></figcaption>
      <div class="mapa" id="mapa"></div>${legenda()}
    </figure>
  </section>

  <section class="bloco entra"><h2>O que o site confere nas suas cartas</h2>
    <ul class="checa">${CHECA.map(([i, t, d]) => `<li>${icone(i)}<div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ul></section>

  <section class="bloco como entra"><h2>Como exportar seu deck do Anki</h2>
    <ol class="passos"><li><b>No computador, abra o Anki</b><span>Clique na engrenagem ao lado do deck e escolha Exportar.</span></li>
    <li><b>Troque o formato</b><span>Em "Formato de exportação", escolha "Notas em texto simples (.txt)".</span></li>
    <li><b>Exporte e envie aqui</b><span>Salve o arquivo e solte na caixa acima. Usa outro aplicativo? <a href="#duvidas">Veja como fazer</a>.</span></li></ol></section>`;

  ligarEscolhas(el);
  desenho = mapa($('#mapa', el), { niveis: salvo ? niveisDe(salvo) : ilustracao(), resumo: salvo ? 'Mapa das 3.000 famílias de palavras mais usadas no seu último deck analisado.' : 'Ilustração do mapa de palavras: quase todas as mais usadas acesas, e cada vez menos nas seguintes.' });

  const caixa = $('#solta', el), espera = $('.solta-espera', el), anda = $('.solta-anda', el), erro = $('.solta-erro', el), entrada = $('#arquivo', el);
  const estado = (qual) => { espera.hidden = qual !== 'espera'; anda.hidden = qual !== 'anda'; caixa.classList.toggle('andando', qual === 'anda'); };
  const progresso = (p) => { $('#anda-barra', el).style.width = `${Math.round(p * 100)}%`; const t = ETAPAS.findLast(([x]) => p >= x)[1]; if ($('#etapa', el).textContent !== t) $('#etapa', el).textContent = t; };
  async function rodar(tarefa, extra = {}) {
    const minha = ++vez; erro.hidden = true; estado('anda'); progresso(0); $('#cancelar', el).focus();
    try {
      // um instante para a pessoa ver que começou, mesmo quando a análise leva milésimos
      const [r] = await Promise.all([tarefa(progresso), new Promise((ok) => setTimeout(ok, 650))]);
      if (minha !== vez) return;
      progresso(1); salvarResultado({ ...r, ...extra }); location.hash = '#resultado';
    } catch (e) {
      if (minha !== vez) return;
      estado('espera'); entrada.value = ''; erro.hidden = false;
      erro.innerHTML = `${icone('alerta')}<div><b></b><p></p></div>`; $('b', erro).textContent = e.titulo || 'Não foi possível analisar este arquivo'; $('p', erro).textContent = e.texto || 'Recarregue a página e tente de novo.';
      if (!e.codigo) console.error(e);
      erro.scrollIntoView({ block: 'nearest' });
    }
  }
  const receber = (arquivos) => { if (!arquivos?.length) return; if (arquivos.length > 1) aviso('Um arquivo por vez. Vamos analisar o primeiro.', 'info'); rodar((p) => analisarArquivo(arquivos[0], p)); };
  entrada.addEventListener('change', () => receber(entrada.files));
  let dentro = 0;
  caixa.addEventListener('dragenter', () => { dentro++; caixa.classList.add('sobre'); });
  caixa.addEventListener('dragleave', () => { if (--dentro <= 0) { dentro = 0; caixa.classList.remove('sobre'); } });
  caixa.addEventListener('drop', (e) => { e.preventDefault(); dentro = 0; caixa.classList.remove('sobre'); if (!caixa.classList.contains('andando')) receber(e.dataTransfer.files); });
  $('#cancelar', el).addEventListener('click', () => { vez++; cancelar(); estado('espera'); entrada.value = ''; entrada.focus(); });
  $('#exemplo', el).addEventListener('click', () => rodar(async (p) => analisarTexto((await import('../dados/exemplo.js')).EXEMPLO, 'Deck de exemplo', p), { exemplo: true }));
}
export function desmontar() { vez++; cancelar(); desenho?.parar(); desenho = null; }
export function aoMudarPrefs() { desenho?.recolorir(); }
