/* Sobre: o que o site faz, como a conta é feita, estudos e créditos. */
import { icone, logo } from '../icones.js';
import { ESTRUTURAS } from '../dados/gramatica.js';
import { PHRASAL_TXT } from '../dados/phrasal.js';
import { EXPRESSOES_TXT, EXPRESSOES_EXTRA_TXT } from '../dados/expressoes.js';
import { TEMAS } from '../dados/temas.js';
import { PESOS, NIVEIS } from '../analise/nota.js';
import { LIMITES } from '../analise/arquivo.js';
import { num } from '../ui.js';

const linhas = (t) => t.split('\n').length;
const ext = (url, t) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const ETAPAS = [
  ['Lê o arquivo inteiro', `Separa as cartas, descobre qual lado está em inglês, limpa códigos do Anki e junta as repetidas. Nada é por amostra: até ${num(LIMITES.cartas)} cartas, todas são lidas.`],
  ['Junta as palavras em famílias', '"Went" vira "go", "I\'m" vira "I am", "children" vira "child". Assim cada família conta uma vez só. Ele também sabe quais famílias têm a mesma raiz, como "happy", "unhappy" e "happiness".'],
  ['Compara com as palavras mais faladas', 'A lista vem de milhões de legendas de filmes e séries e está em ordem de uso. O site vê quantas das 100, 500, 1.000, 2.000, 3.000 e 5.000 primeiras estão no seu deck.'],
  ['Confere com listas de pesquisadores', 'O site compara o deck com o NGSL e o NGSL-Spoken, feitos a partir do Cambridge English Corpus, e com os níveis A1 a B2 do CEFR-J. A lista de inglês falado entra na nota.'],
  ['Procura estruturas, phrasal verbs e expressões', `São ${ESTRUTURAS.length} estruturas de gramática, ${linhas(PHRASAL_TXT)} phrasal verbs e ${linhas(EXPRESSOES_TXT) + linhas(EXPRESSOES_EXTRA_TXT)} expressões, reconhecidos por padrões de palavras, no passado, em perguntas, com outras palavras no meio ou com o objeto separado. Antes de dizer que uma expressão falta, ele procura de novo nas cartas pelas palavras-chave.`],
  ['Olha o contexto', `Cada frase é lida inteira, palavra por palavra e na ordem. É assim que o site separa "I used to work" (costumava) de "I'm used to it" (estou acostumado), ou "I'll call" de "I was called". Ele também confere ${TEMAS.length} assuntos do dia a dia, como comida, viagem e trabalho.`],
  ['Aponta detalhes, se você quiser', 'Cartas repetidas, palavras com mais de um sentido, pares parecidos como "on time" e "in time", acentos do português e escrita do inglês. Você marca o que quer ver.'],
  ['Vê o que você consegue fazer em uma conversa', 'São dez situações, como puxar assunto, pedir para repetir, contar algo que aconteceu e dar opinião. Cada uma junta a gramática, as expressões e os phrasal verbs que ela pede.'],
  ['Calcula a nota e explica', 'Cada parte vira uma porcentagem, e as quatro viram uma nota. O site mostra o que melhorar na ordem do que mais ajuda e monta cartas prontas com o que falta.'],
];
export function montar(el) {
  el.innerHTML = `
  <section class="card sobre-heroi entra">${logo(84)}<div><h1>Inglês Confortável</h1>
    <p class="sub">Um site grátis que analisa o seu deck de inglês e mostra se ele prepara você para conversar e entender a língua no dia a dia. Ele não usa inteligência artificial: as listas de palavras e as regras fazem parte do próprio site e rodam no seu aparelho, sem serviço de fora.</p></div></section>
  <section class="bloco entra"><h2>Como a análise funciona</h2><ol class="passos plano">${ETAPAS.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol></section>
  <div class="grade grade-2">
    <section class="card entra"><div class="card-cab"><h2>Como a nota é feita</h2></div>
      <ul class="partes sem-link">${[['Vocabulário', PESOS.vocabulario], ['Gramática', PESOS.gramatica], ['Phrasal verbs', PESOS.phrasal], ['Expressões', PESOS.expressoes]].map(([t, p]) => `<li><div><span class="parte-nome">${t}</span><div class="barra"><div class="barra-valor" style="width:${p}%"></div></div><b>${p}%</b></div></li>`).join('')}</ul>
      <p class="mini">No vocabulário, as 1.000 palavras mais usadas valem 35% dos pontos, as 1.000 seguintes valem 18%, as outras 1.000 valem 12% e a lista de inglês falado do NGSL vale 35%. Na gramática, conta mais o que mais aparece em conversa. Nos phrasal verbs e nas expressões, os mais usados valem mais, e os itens "para ir além" pesam pouco.</p>
      <p class="mini">Os pesos são uma escolha do site, não uma medida oficial. Um deck que cobre menos de 90% das palavras faladas não passa de 74.</p></section>
    <section class="card entra"><div class="card-cab"><h2>O que cada nível quer dizer</h2></div>
      <dl class="niveis">${NIVEIS.map((n, i) => `<div><dt>${n.nome}<small>${i ? `${n.min} a ${NIVEIS[i - 1].min - 1}` : `${n.min} a 100`}</small></dt><dd>${n.frase}</dd></div>`).join('')}</dl></section>
  </div>
  <section class="bloco entra"><h2>Por que 3.000 famílias de palavras</h2>
    <p class="texto">Poucas palavras aparecem o tempo todo, e muitas quase nunca. Quem conhece as mais usadas entende boa parte do que ouve. Estudos com filmes e com histórias faladas apontam de 2.000 a 3.000 famílias para conhecer cerca de 95% das palavras.</p>
    <p><a class="btn btn-sec" href="#fontes">${icone('livro')} Ver fontes e referências</a></p></section>
  <section class="bloco entra"><h2>O que o site não mede</h2>
    <ul class="limites"><li>O que você já sabe de cor, sua pronúncia e seu ouvido.</li><li>Qual sentido de uma palavra a carta ensina, nem se a tradução está certa.</li><li>Compreensão garantida. A porcentagem é sobre palavras de legendas, não sobre quanto você vai entender.</li>
    <li>As famílias do site juntam só as formas da palavra. As dos estudos juntam também derivadas, então os números são próximos, não iguais.</li></ul></section>
  <div class="bloco">
    <section class="card entra"><div class="card-cab"><h2>Quem fez</h2></div>
      <p>Criado por <b>Pablo Gonçalves Santos</b>, com a ajuda do Claude.</p>
      <p class="mini">O menu e o visual vêm do ${ext('https://github.com/pablogsantoscontato-ops/Proeficiencia-Estudo', 'Proficiency Study')}, e as frases do deck de exemplo vêm do ${ext('https://github.com/pablogsantoscontato-ops/English-Hacks', 'English Mastery')}, outros projetos do Pablo.</p>
      <p class="mini">${icone('codigo')} ${ext('https://github.com/pablogsantoscontato-ops/Ingles-Confortavel-', 'Ver o código no GitHub')}</p></section>
  </div>`;
}
