# Inglês Confortável

Site grátis que lê o TXT exportado do Anki e mostra quanto o deck cobre do inglês usado em conversa: palavras mais usadas, gramática, phrasal verbs, expressões e assuntos do dia a dia. Também diz o que melhorar, monta cartas prontas com o que falta e gera um relatório em PDF.

Criado por **Pablo Gonçalves Santos**, com a ajuda do Claude.

**Site:** https://pablogsantoscontato-ops.github.io/Ingles-Confortavel-/

## Como funciona

- Tudo roda no navegador, sem inteligência artificial, sem servidor e sem serviço de fora. O arquivo do usuário não sai do aparelho.
- HTML, CSS e JavaScript puros, sem etapa de build. O GitHub Pages serve os arquivos como estão.
- A análise roda em um Web Worker, com limite de tamanho, de cartas e de tempo (`js/analise/arquivo.js`).

## Pastas

| Pasta | O que tem |
| --- | --- |
| `js/analise/` | O motor: leitura do arquivo, palavras, padrões, nota e textos do resultado |
| `js/dados/` | As listas: frequência, gramática, phrasal verbs, expressões, assuntos e o deck de exemplo |
| `js/paginas/` | Uma página por arquivo |
| `js/pdf/` | O relatório em PDF |
| `js/conteudo/` | As perguntas da página Dúvidas |
| `css/` | Cores e fontes em `tokens.css`, páginas em `paginas.css` |
| `ferramentas/` | Scripts que geram a lista de frequência e as fontes do PDF |
| `testes/` | Testes do motor |

## Rodar e testar

```
npm start   # abre em http://127.0.0.1:4173
npm test
```

Precisa do Node 20.11 ou mais novo. Não há nada para instalar.

## Créditos e licenças

- Frequência das palavras: [FrequencyWords](https://github.com/hermitdave/FrequencyWords), de Hermit Dave, a partir do OpenSubtitles 2018. Dados em CC BY-SA 4.0. `js/dados/frequencia.js` é uma versão adaptada e segue a mesma licença.
- Agrupamento das formas das palavras com a ajuda do [WordNet](https://wordnet.princeton.edu/), da Princeton University.
- PDF: [jsPDF](https://github.com/parallax/jsPDF), licença MIT (`vendor/jspdf.LICENSE.txt`).
- Fontes Inter e Schibsted Grotesk, licença SIL OFL 1.1 (`vendor/fonts/`).
