/* Fontes e referências: tudo em uma página só, para não pesar as outras. */
const ext = (url, t) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const ESTUDOS = [
  ['van Zeeland e Schmitt, 2013', 'A maioria dos participantes entendeu bem histórias faladas conhecendo 90% das palavras. Com 95% o resultado variou menos entre as pessoas, e isso pede de 2.000 a 3.000 famílias.', 'https://doi.org/10.1093/applin/ams074'],
  ['Webb e Rodgers, 2009', 'Em 318 filmes, as 3.000 famílias mais usadas, somadas a nomes próprios e interjeições, cobriram 95,76% das palavras.', 'https://doi.org/10.1093/applin/amp010'],
  ['Webb, 2021', 'Uma revisão de vários estudos: para ouvir inglês, as 3.000 famílias mais usadas aparecem muitas vezes como a meta que chega a 95%.', 'https://files.eric.ed.gov/fulltext/EJ1316858.pdf'],
];
const FONTES_SITE = [
  ['NGSL-Spoken 1.2', 'Browne e Culligan. As 721 palavras que formam até 90% do inglês falado sem roteiro. Usamos 719: saíram duas marcas de transcrição.', 'https://www.newgeneralservicelist.com/ngsl-spoken', 'Licença CC BY-SA 4.0'],
  ['NGSL 1.2', 'Browne, Culligan e Phillips. Cerca de 2.800 palavras essenciais, tiradas de 273 milhões de palavras do Cambridge English Corpus. Cobre perto de 92% dos textos comuns.', 'https://www.newgeneralservicelist.com/new-general-service-list', 'Licença CC BY-SA 4.0'],
  ['CEFR-J 1.5', 'Yukio Tono, Universidade de Estudos Estrangeiros de Tóquio. Diz em que nível, de A1 a B2, cada palavra costuma ser aprendida.', 'https://github.com/openlanguageprofiles/olp-en-cefrj', 'Uso livre com citação da fonte'],
  ['Phrasal verbs: Liu e a PHaVE List', 'Os 150 phrasal verbs mais frequentes, com dados do COCA, o grande banco de inglês americano. Nossa lista tem textos próprios e inclui a maioria deles (122 dos 150).', 'https://doi.org/10.1177/1362168814559798', 'Usada só para conferir, sem copiar o conteúdo'],
  ['Ordem das palavras: FrequencyWords', 'Hermit Dave. Contagem de palavras em legendas de filmes e séries do OpenSubtitles 2018. Tiramos nomes próprios, ruídos e palavrões e juntamos as formas de cada palavra com a ajuda do WordNet, da Universidade de Princeton.', 'https://github.com/hermitdave/FrequencyWords', 'Licença CC BY-SA 4.0'],
];
const CONSULTA = [
  ['English Vocabulary Profile, de Cambridge', 'Mostra o nível de cada sentido de uma palavra, com opção de inglês americano. Cambridge não permite usar a lista em outros sites.', 'https://www.englishprofile.org/wordlists'],
  ['Cambridge Dictionary', 'O site leva você direto para a palavra no dicionário, para ver significado e pronúncia.', 'https://dictionary.cambridge.org/dictionary/english-portuguese/'],
  ['Oxford 3000 e 5000', 'As palavras que Oxford recomenda aprender primeiro, com níveis de A1 a C1.', 'https://www.oxfordlearnersdictionaries.com/wordlists/oxford3000-5000'],
  ['COCA, Corpus of Contemporary American English', 'Um grande banco de inglês americano falado e escrito, usado em muitos estudos, como o dos phrasal verbs acima.', 'https://www.english-corpora.org/coca/'],
];
const lista = (l) => `<ul class="estudos">${l.map(([a, t, u, c]) => `<li><h3>${ext(u, a)}</h3><p>${t}</p>${c ? `<p class="licenca">${c}</p>` : ''}</li>`).join('')}</ul>`;
export function montar(el) {
  el.innerHTML = `<div class="cab-pagina entra"><div><h1>Fontes e referências</h1><p class="sub">De onde vêm as listas e os números do site. Abra qualquer link para conferir.</p></div></div>
  <section class="entra"><h2>Listas usadas na análise</h2>${lista(FONTES_SITE)}</section>
  <section class="bloco entra"><h2>Estudos sobre quantas palavras é preciso saber</h2>${lista(ESTUDOS)}</section>
  <section class="bloco entra"><h2>Referências para estudar mais</h2><p class="texto">Estas são muito respeitadas, mas pertencem aos seus donos. O site indica o link e não copia o conteúdo.</p>${lista(CONSULTA)}</section>
  <p class="aviso-info-txt">Gramática, expressões, assuntos e exemplos foram escritos para este site. Nenhuma das instituições citadas fez, apoia ou revisou o Inglês Confortável.</p>`;
}
