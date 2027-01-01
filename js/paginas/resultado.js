/* Resultado da análise: resumo e uma aba por assunto. */
import { icone } from '../icones.js';
import { ABAS } from '../rotas.js';
import { $, $$, esc, num, porc, plural, anel, animarProgresso, contar, copiar, baixar, aviso, vazio, normalizar } from '../ui.js';
import { resultado, prefs } from '../armazenamento.js';
import { minhasCartas, abrirCartas } from './cartas.js';
import { escolhas, ligarEscolhas } from './escolhas.js';
import { criarBusca, itemSanfona } from '../busca.js';
import { mapa, legenda, niveisDe } from '../mapa.js';
import { ESTRUTURAS, GRUPOS } from '../dados/gramatica.js';
import { SITUACOES } from '../dados/expressoes.js';
import { PHRASAL, EXPRESSOES, ALVO_CARTAS, PARECIDAS, GRUPOS_PARECIDAS, SENTIDOS } from '../analise/motor.js';
import { PALAVRAS, familiaDe } from '../analise/texto.js';
import { verTroca, LEITURA } from '../analise/troca.js';
import { parentes } from '../analise/raizes.js';
import { NGSL_FALADO, CEFR } from '../dados/fontes.js';
import { TEMAS } from '../dados/temas.js';
import { PESOS, NIVEIS } from '../analise/nota.js';
import { PARTES, RESPOSTA, sinal, nivelDe, pctCob, explicarPerguntas, prioridades, cartoesSugeridos, pontosFortes, assuntos as lerAssuntos, LISTAS, fonte } from '../analise/veredito.js';

const DADOS = { PHRASAL, EXPRESSOES };
let desenho = null, trocar = null;
const pilula = ([cor, txt]) => `<span class="pilula ${cor}">${txt}</span>`;
const barra = (pct, cor = '') => `<div class="barra ${cor}"><div class="barra-valor" data-alvo="${Math.min(100, pct)}"></div></div>`;

/* ---------- Resumo ---------- */
function resumo(el, r) {
  const n = nivelDe(r), pr = prioridades(r, DADOS), pf = pontosFortes(r, DADOS), c = r.cartas;
  el.innerHTML = `
  <section class="card veredito entra n-${n.id}">
    ${anel({ pct: r.nota.total, tam: 168, esp: 13, cls: 'anel-nota', cor: `var(--${{ otimo: 'verde', bom: 'marca', construcao: 'amarelo', inicio: 'vermelho' }[n.id]})`, conteudo: `<b class="anel-num" id="nota">${r.nota.total}</b><small>de 100</small>` })}
    <div><ol class="escala" aria-label="Nível do deck: ${n.nome}">${[...NIVEIS].reverse().map((x) => `<li class="${x.id === n.id ? 'aqui' : ''}"${x.id === n.id ? ' aria-current="true"' : ''}>${x.nome}</li>`).join('')}</ol><h2 class="veredito-frase">${n.frase}</h2>
      <p>Ele prepara bem para <b>${r.nota.prontos} de ${r.nota.momentos.length}</b> situações de conversa e cobre <b>${pctCob(r)}%</b> das palavras faladas no dia a dia.${pr[0] ? ` O que mais ajuda agora: <b>${esc(pr[0].titulo.charAt(0).toLowerCase() + pr[0].titulo.slice(1))}</b>.` : ' Não há nada urgente para mudar.'}</p>
      <div class="veredito-acoes"><button type="button" class="btn btn-primario" data-pdf>${icone('download')} Baixar relatório em PDF</button><button type="button" class="btn btn-sec" data-pdf="melhorias">${icone('alvo')} Baixar só as melhorias</button><a class="btn btn-fantasma" href="#melhorar">Ver o que melhorar</a></div></div>
  </section>
  <ul class="perguntas3">${explicarPerguntas(r).map((q) => `<li class="card entra"><h3>${q.p}</h3><p class="resposta ${RESPOSTA[q.s][0]}">${RESPOSTA[q.s][1]}</p><p class="mini">${q.texto}</p></li>`).join('')}</ul>
  <section class="card entra"><div class="card-cab"><h2>Em uma conversa de verdade, seu deck ajuda você a</h2></div>
    <ul class="partes largas">${[...r.nota.momentos].sort((a, b) => a.pct - b.pct).map((m) => { const s = sinal(m.pct); return `<li><a href="#${m.aba}"><span class="parte-nome">${m.nome}</span>${barra(m.pct, s[0])}<b>${m.pct}%</b>${pilula(s)}${icone('dir')}</a></li>`; }).join('')}</ul>
    <p class="nota-rodape">Junta a gramática, as expressões e os phrasal verbs que cada situação pede. Começa pelo que está mais fraco. <a href="#conversa">Veja também a troca em tempo real</a>: devolver a pergunta, reagir e ganhar tempo.</p></section>
  <section class="card dois entra"><div><h2>Pontos fortes</h2>${pf.length ? `<ul class="fortes">${pf.map((t) => `<li>${icone('check')}<span>${t}</span></li>`).join('')}</ul>` : '<p class="mini">Ainda não há um ponto forte claro. As cartas que faltam ao lado são um bom começo.</p>'}</div>
    <div><h2>Onde precisa melhorar</h2>${pr.length ? `<ul class="fracos">${pr.slice(0, 4).map((p) => `<li>${icone('alvo')}<span>${p.aba ? `<a href="#${p.aba}">${esc(p.titulo)}</a>` : esc(p.titulo)}</span></li>`).join('')}</ul>` : '<p class="mini">Nada urgente. Continue revisando.</p>'}</div></section>
  <section class="card entra"><div class="card-cab"><h2>Como está cada parte</h2></div>
    <ul class="partes">${PARTES.map(([k, t, aba]) => { const v = r.nota.partes[k], s = sinal(v); return `<li><a href="#${aba}"><span class="parte-nome">${t}</span>${barra(v, s[0])}<b>${porc(v)}</b>${pilula(s)}${icone('dir')}</a></li>`; }).join('')}</ul>
    <p class="nota-rodape">A nota junta vocabulário (${PESOS.vocabulario}%), gramática (${PESOS.gramatica}%), phrasal verbs (${PESOS.phrasal}%) e expressões (${PESOS.expressoes}%). <a href="#sobre">Entenda a conta</a>.</p></section>
  <section class="card entra"><div class="card-cab"><h2>Mapa das 3.000 palavras mais usadas</h2><a class="btn btn-fantasma btn-peq" href="#vocabulario">Ver as que faltam</a></div>
    <div class="mapa" id="mapa"></div>${legenda(r.vocab.faltam.length)}</section>
  <section class="card entra"><div class="card-cab"><h2>Suas cartas</h2></div>
    <dl class="fatos">${[['Cartas no arquivo', num(c.total)], ['Cartas analisadas', num(c.analisadas)], ['Famílias de palavras diferentes', num(r.vocab.familias)], ['Palavras por carta, em média', num(r.media, 1)], ['Cartas com frase (4 palavras ou mais)', `${num(c.frases)} (${porc((c.frases / c.analisadas) * 100)})`], ['Cartas com uma palavra só', num(c.soltas)], ['Repetidas', num(c.repetidas)], ['Sem tradução', r.temTraducao ? num(c.semTraducao) : 'O arquivo não tem tradução'],
      ...(c.semIngles + c.outraLingua ? [['Puladas por não ter inglês', num(c.semIngles + c.outraLingua)]] : []), ...(c.cortadas ? [['Muito longas (lidas em parte)', num(c.cortadas)]] : [])].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    ${r.invertido ? '<p class="nota-rodape">Neste deck o inglês está no verso. A análise usou o lado certo.</p>' : ''}
    <p class="nota-rodape"><a href="#revisar">Revisar cartas</a>: repetidas, sentidos duplos, palavras parecidas, acentos e escrita.</p></section>
  <p class="aviso-info-txt">${icone('sobre')}<span>O resultado mostra o que está nas cartas, não o que você já sabe de cor. Ter a palavra no deck é o primeiro passo: revisar e ouvir inglês é o que fixa.</span></p>`;
  const usos = new Map(r.vocab.tem);
  desenho = mapa($('#mapa', el), { niveis: niveisDe(r), resumo: `Mapa das 3.000 famílias de palavras mais usadas: ${num(3000 - r.vocab.faltam.length)} estão no deck e ${num(r.vocab.faltam.length)} faltam. A lista completa está na aba Vocabulário.`,
    rotulo: (i) => `${PALAVRAS[i].w}: ${usos.has(i) ? `em ${plural(usos.get(i), 'carta', 'cartas')}` : 'falta no deck'} (${num(i + 1)}ª mais usada)` });
  contar($('#nota', el), r.nota.total);
}

/* ---------- Vocabulário ---------- */
const LOTES = [[0, 500, 'Até 500'], [500, 1000, '501 a 1.000'], [1000, 2000, '1.001 a 2.000'], [2000, 3000, '2.001 a 3.000']];
function vocabulario(el, r) {
  const cob = r.vocab.cobertura, usos = new Map(r.vocab.tem), falado = new Set(fonte(r, 'falado').faltam.map(familiaDe)), umaVez = r.vocab.tem.filter(([, n]) => n === 1).map(([k]) => k);
  el.innerHTML = `
  <section class="card cobre entra"><div><p class="grande-num"><b>${pctCob(r)}%</b></p><h2>das palavras faladas no dia a dia estão no seu deck</h2>
      <p class="mini">Uma palavra muito comum, como "you", pesa mais que uma rara. Por isso poucas palavras já cobrem bastante. A contagem vem de milhões de falas de legendas.</p></div>
    <div class="regua" role="img" aria-label="${pctCob(r)}% de cobertura. Referências: 90% e 95%.">${barra(cob)}<i style="left:90%"><span>90%</span></i><i style="left:95%"><span>95%</span></i></div>
    <p class="mini">Em um estudo, a maioria das pessoas entendeu bem histórias faladas conhecendo 90% das palavras, e os autores sugerem 95% como meta mais segura. Isso pede de 2.000 a 3.000 famílias. <a href="#fontes">Ver os estudos</a>.</p></section>
  <section class="card entra"><div class="card-cab"><h2>Quanto você tem das mais usadas</h2></div>
    <table class="faixas"><thead><tr><th>Faixa</th><th class="fx-barra"><span class="sr">Progresso</span></th><th>No deck</th><th>Parte</th></tr></thead><tbody>${r.vocab.faixas.map((f) => `<tr><th scope="row">${num(f.ate)} mais usadas</th><td class="fx-barra">${barra(f.pct, sinal(f.pct)[0])}</td><td>${num(f.tem)}</td><td><b>${porc(f.pct)}</b></td></tr>`).join('')}</tbody></table>
    <p class="nota-rodape">Cada família conta uma vez: "go, goes, went, gone, going" é uma só.</p></section>
  <section class="card entra"><div class="card-cab"><h2>Conferido com listas de pesquisadores</h2></div>
    <ul class="partes sem-link">${LISTAS.map(([id, t]) => { const f = fonte(r, id); return `<li><div><span class="parte-nome">${t}</span>${barra(f.pct, sinal(f.pct)[0])}<b>${num(f.tem)} de ${num(f.n)}</b></div></li>`; }).join('')}</ul>
    <p class="nota-rodape">O NGSL foi feito a partir do Cambridge English Corpus, um banco de inglês falado e escrito de verdade. Os níveis A1 a B2 vêm do CEFR-J, da Universidade de Estudos Estrangeiros de Tóquio. Eles mostram as palavras do deck, não o seu nível de inglês. <a href="#fontes">Ver as fontes</a>.</p></section>
  <section class="card entra"><div class="card-cab"><h2>Palavras que faltam, da mais usada para a menos usada</h2><button type="button" class="btn btn-sec btn-peq" id="copiar-pal">${icone('copiar')} Copiar lista</button></div>
    <div class="segmentos" role="group" aria-label="Faixa">${LOTES.map(([a, b, t], i) => `<button type="button" data-lote="${i}">${t} <small>${num(r.vocab.faltam.filter((k) => k >= a && k < b).length)}</small></button>`).join('')}</div>
    <div id="faltam"></div><p class="nota-rodape">O ponto azul marca as palavras que também estão na lista de inglês falado do NGSL: comece por elas. Toque em uma palavra para ver o significado no dicionário Cambridge.</p></section>
  ${umaVez.length ? `<section class="card entra"><div class="card-cab"><h2>Aparecem em uma carta só (${num(umaVez.length)})</h2></div><p class="mini">Já estão no deck, mas você vê pouco. Mais uma frase com cada uma ajuda a fixar.</p><p class="lista-corrida" lang="en">${umaVez.slice(0, 120).map((k) => PALAVRAS[k].w).join(', ')}${umaVez.length > 120 ? '...' : ''}</p></section>` : ''}
  <section class="card entra"><div class="card-cab"><h2>Explore as famílias de palavras</h2></div><p class="mini">As 5.000 famílias mais usadas. Abra uma para ver as formas dela, as palavras da mesma raiz e as suas cartas.</p><div id="familias"></div></section>`;
  familias($('#familias', el), r);
  let lote = Math.max(0, LOTES.findIndex(([a, b]) => r.vocab.faltam.some((k) => k >= a && k < b))), limite = 120;
  const doLote = () => r.vocab.faltam.filter((k) => k >= LOTES[lote][0] && k < LOTES[lote][1]);
  const desenhar = () => {
    $$('[data-lote]', el).forEach((b) => { const on = +b.dataset.lote === lote; b.classList.toggle('ativo', on); b.setAttribute('aria-pressed', on); });
    const l = doLote();
    $('#faltam', el).innerHTML = l.length ? `<ul class="palavras">${l.slice(0, limite).map((k) => `<li><a lang="en" href="https://dictionary.cambridge.org/dictionary/english-portuguese/${encodeURIComponent(PALAVRAS[k].w)}"${falado.has(k) ? ' class="da-fala"' : ''} target="_blank" rel="noopener noreferrer">${esc(PALAVRAS[k].w)}${falado.has(k) ? '<span class="sr"> (lista de inglês falado)</span>' : ''}</a></li>`).join('')}</ul>${l.length > limite ? `<div class="ver-mais"><button type="button" class="btn btn-sec" id="mais-pal">Ver mais (${num(l.length - limite)})</button></div>` : ''}` : `<p class="completo">${icone('check')} Você tem todas as palavras desta faixa.</p>`;
    $('#mais-pal', el)?.addEventListener('click', () => { limite += 300; desenhar(); });
  };
  $$('[data-lote]', el).forEach((b) => b.addEventListener('click', () => { lote = +b.dataset.lote; limite = 120; desenhar(); }));
  $('#copiar-pal', el).addEventListener('click', () => { const l = doLote(); if (l.length) copiar(l.map((k) => PALAVRAS[k].w).join('\n'), `${plural(l.length, 'palavra copiada', 'palavras copiadas')}`); else aviso('Não falta nenhuma nesta faixa', 'info'); });
  desenhar();
}

/** Lista das famílias com filtros: o que falta, faixa, nível, tipo e assunto. */
function familias(el, r) {
  const u = r.vocab.uso, niveis = Object.entries(CEFR).map(([id, t]) => [id, new Set(t.split(' ').map(familiaDe))]), fala = new Set(NGSL_FALADO.split(' ').map(familiaDe)), temas = TEMAS.map((t) => new Set(t.palavras.map(familiaDe)));
  const itens = u.map((n, k) => ({ id: `f${k}`, k, n, cat: !n ? 'falta' : n < 3 ? 'pouco' : 'ok' })), qtd = (c) => itens.filter((x) => x.cat === c).length;
  const marcada = (k) => `<li><a lang="en"${u[k] ? ' class="tem-familia"' : ''} href="https://dictionary.cambridge.org/dictionary/english-portuguese/${encodeURIComponent(PALAVRAS[k].w)}" target="_blank" rel="noopener noreferrer">${esc(PALAVRAS[k].w)}${k >= u.length ? '' : `<span class="sr">${u[k] ? ' (está no deck)' : ' (falta)'}</span>`}</a></li>`;
  criarBusca(el, { itens, porPagina: 12, placeholder: 'Pesquise uma palavra em inglês', textoDe: (x) => normalizar(`${PALAVRAS[x.k].w} ${PALAVRAS[x.k].formas.join(' ')}`),
    ordenar: (l, t) => { const q = t.join(' '), pos = (x) => { const p = PALAVRAS[x.k]; return p.w === q ? 0 : p.formas.includes(q) ? 1 : p.w.startsWith(q) ? 2 : 3; }; return [...l].sort((a, b) => pos(a) - pos(b) || a.k - b.k); },
    categorias: [['falta', 'Faltam'], ['pouco', 'Em 1 ou 2 cartas'], ['ok', 'Em 3 ou mais']].map(([id, t]) => ({ id, nome: `${t} (${num(qtd(id))})` })),
    selecoes: [
      { id: 'faixa', nome: 'Faixa de uso', tudo: 'Todas', opcoes: [[0, '1 a 1.000'], [1, '1.001 a 2.000'], [2, '2.001 a 3.000'], [3, '3.001 a 4.000'], [4, '4.001 a 5.000']], testa: (x, v) => Math.floor(x.k / 1000) === +v },
      { id: 'nivel', nome: 'Nível', opcoes: niveis.map(([id]) => [id, id]), testa: (x, v) => niveis.find(([id]) => id === v)[1].has(x.k) },
      { id: 'tipo', nome: 'Tipo', opcoes: [['verbo', 'Verbos'], ['outras', 'Outras palavras'], ['fala', 'Lista de inglês falado'], ['raiz', 'Com palavras da mesma raiz']], testa: (x, v) => (v === 'verbo' ? PALAVRAS[x.k].verbo : v === 'outras' ? !PALAVRAS[x.k].verbo : v === 'fala' ? fala.has(x.k) : parentes(x.k).length > 0) },
      { id: 'tema', nome: 'Assunto', opcoes: TEMAS.map((t, i) => [i, esc(t.nome)]), testa: (x, v) => temas[+v].has(x.k) },
    ],
    renderItem: (x) => itemSanfona({ id: x.id, titulo: PALAVRAS[x.k].w, termos: [], rotuloCat: x.n ? plural(x.n, 'carta', 'cartas') : 'Falta', corCat: { falta: 'vermelho', pouco: 'amarelo', ok: 'verde' }[x.cat], corpo: (box) => {
      const p = PALAVRAS[x.k], raiz = parentes(x.k).slice(0, 20);
      box.innerHTML = `<p>${num(x.k + 1)}ª família mais usada.${p.formas.length ? ` Formas: <span lang="en">${esc([p.w, ...p.formas.slice(0, 12)].join(', '))}</span>.` : ''}</p>${raiz.length ? `<h4>Da mesma raiz</h4><ul class="palavras">${raiz.map(marcada).join('')}</ul><p class="mini">Em verde, as que já estão no seu deck.</p>` : ''}<div class="acoes-linha">${x.n ? `<button type="button" class="btn btn-sec btn-peq" data-ver="">Ver nas minhas cartas</button>` : ''}${raiz.length ? `<button type="button" class="btn btn-sec btn-peq" data-ver="raiz">Ver cartas da mesma raiz</button>` : ''}<a class="btn btn-fantasma btn-peq" href="https://dictionary.cambridge.org/dictionary/english-portuguese/${encodeURIComponent(p.w)}" target="_blank" rel="noopener noreferrer">Significado</a></div>`;
      $$('[data-ver]', box).forEach((b) => b.addEventListener('click', () => abrirCartas({ q: p.w, lado: 'en', modo: b.dataset.ver })));
    } }) });
}

/* ---------- Gramática, phrasal verbs e expressões: a mesma lista com filtros ---------- */
function exemplos(caixa, achados, sug, filtro) {
  const add = (tag, cls, txt, lang) => { const x = document.createElement(tag); if (cls) x.className = cls; if (lang) x.lang = lang; x.textContent = txt; caixa.appendChild(x); return x; };
  if (achados.ex.length) {
    add('h4', '', 'Nas suas cartas'); const ul = document.createElement('ul'); ul.className = 'exs';
    achados.ex.forEach(([en, pt]) => { const li = document.createElement('li'), b = document.createElement('span'); b.lang = 'en'; b.textContent = en; li.appendChild(b); if (pt) { const s = document.createElement('small'); s.textContent = pt; li.appendChild(s); } ul.appendChild(li); }); caixa.appendChild(ul);
    if (filtro && achados.n > achados.ex.length) { const b = add('button', 'btn btn-sec btn-peq ver-todas', `Ver as ${num(achados.n)} cartas`); b.type = 'button'; b.addEventListener('click', () => abrirCartas(filtro)); }
  }
  if (achados.perto) {
    add('h4', '', 'Parecida no seu deck'); const p = add('p', 'perto', achados.perto[0]); p.lang = 'en'; add('p', 'mini', 'Ela usa as mesmas palavras, mas não a expressão. Se para você o sentido é o mesmo, pode ignorar esta falta.');
  }
  if (sug) {
    add('h4', '', achados.n ? 'Outro exemplo' : 'Exemplo para criar uma carta'); const d = document.createElement('div'); d.className = 'sug';
    const t = document.createElement('div'), en = document.createElement('span'), pt = document.createElement('small'); en.lang = 'en'; en.textContent = sug[0]; pt.textContent = sug[1]; t.append(en, pt);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-sec btn-peq'; b.innerHTML = `${icone('copiar')} Copiar carta`; b.addEventListener('click', () => copiar(sug.join('\t'), 'Carta copiada')); d.append(t, b); caixa.appendChild(d);
  }
}
const ESTADOS = { falta: ['vermelho', 'Falta'], pouco: ['amarelo', 'Pouco'], ok: ['verde', 'Bem coberto'] };
function lista(el, itens, { categorias, placeholder, selecoes }) {
  const ordem = itens.map((x, i) => [x, i]).sort((a, b) => a[0].ordem - b[0].ordem || a[1] - b[1]).map(([x]) => x);
  criarBusca(el, { itens: ordem, categorias, selecoes, porPagina: 20, placeholder, textoDe: (x) => normalizar(x.busca),
    renderItem: (x) => itemSanfona({ id: x.id, titulo: x.titulo, termos: [], rotuloCat: x.n ? plural(x.n, 'carta', 'cartas') : 'Falta', corCat: ESTADOS[x.cat][0], corpo: (box) => { const p = document.createElement('p'); p.textContent = x.uso; box.appendChild(p); exemplos(box, x.achados, x.sug, x.filtro); } }) });
}
const cabLista = (titulo, grande, texto) => `<section class="card cab-lista entra"><p class="grande-num"><b>${grande}</b></p><div><h2>${titulo}</h2><p class="mini">${texto}</p></div></section><div id="lista"></div>`;

function gramatica(el, r) {
  const g = Object.fromEntries(GRUPOS);
  const itens = ESTRUTURAS.map((e, i) => { const a = r.gramatica[i], cat = !a.n ? 'falta' : a.n < ALVO_CARTAS[e.peso] ? 'pouco' : 'ok'; return { id: e.id, filtro: { g: i }, titulo: e.nome, uso: `${e.uso} ${e.peso === 3 ? 'Essencial em conversa.' : e.peso === 2 ? 'Importante em conversa.' : 'Bom para ir além.'}`, n: a.n, achados: a, sug: [e.ex, e.pt], cat, ordem: { falta: 0, pouco: 1, ok: 2 }[cat] * 10 - e.peso, peso: e.peso, grupo: e.grupo, busca: `${e.nome} ${e.uso} ${g[e.grupo]} ${e.ex}` }; });
  el.innerHTML = cabLista('das estruturas mais usadas em conversa aparecem no seu deck', `${r.nota.presentes} de ${ESTRUTURAS.length}`, `${plural(r.nota.firmes, 'está bem coberta', 'estão bem cobertas')}, com cartas suficientes para praticar. O site reconhece as estruturas por padrões de palavras, então uma ou outra frase pode ser contada a mais ou a menos.`)
    .replace('<div id="lista">', `<section class="card entra"><div class="card-cab"><h2>Por assunto</h2></div><ul class="partes sem-link">${GRUPOS.map(([id, nome]) => { const l = itens.filter((x) => x.grupo === id), v = (l.reduce((s, x) => s + { falta: 0, pouco: 0.5, ok: 1 }[x.cat], 0) / l.length) * 100; return `<li><div><span class="parte-nome">${nome}</span>${barra(v, sinal(v)[0])}<b>${l.filter((x) => x.n).length} de ${l.length}</b></div></li>`; }).join('')}</ul></section><div id="lista">`);
  lista($('#lista', el), itens, { placeholder: 'Pesquise uma estrutura (ex.: condicional)', selecoes: [{ id: 'grupo', nome: 'Grupo', opcoes: GRUPOS, testa: (x, v) => x.grupo === v }, { id: 'peso', nome: 'Importância', tudo: 'Todas', opcoes: [[3, 'Essenciais'], [2, 'Importantes'], [1, 'Para ir além']], testa: (x, v) => x.peso === +v }], categorias: [['falta', 'Faltam'], ['pouco', 'Poucas cartas'], ['ok', 'Bem cobertas']].map(([id, t]) => ({ id, nome: `${t} (${itens.filter((x) => x.cat === id).length})` })) });
}
/** Opções de filtro com a quantidade de itens, em ordem alfabética; só as que têm dois ou mais. */
const contados = (l) => { const m = new Map(); l.forEach((x) => m.set(x, (m.get(x) || 0) + 1)); return [...m].filter(([, n]) => n > 1).sort((a, b) => a[0].localeCompare(b[0])).map(([x, n]) => [x, `${x} (${n})`]); };
function phrasal(el, r) {
  const itens = PHRASAL.map((p, i) => { const a = r.phrasal[i], cat = a.n ? 'ok' : p.nivel === 1 ? 'falta' : 'pouco'; return { id: `p${i}`, filtro: { p: i }, v: p.v, part: p.p, sep: p.sep, nivel: p.nivel, titulo: p.nome, uso: `${p.sig.charAt(0).toUpperCase()}${p.sig.slice(1)}. ${p.sep ? 'O objeto pode ficar no meio.' : ''}`, n: a.n, achados: a, sug: [p.ex, p.pt], cat, ordem: { falta: 0, pouco: 1, ok: 2 }[cat] * 4 + p.nivel, busca: `${p.nome} ${p.sig} ${p.ex}` }; });
  const tem = itens.filter((x) => x.n).length;
  el.innerHTML = cabLista('dos phrasal verbs mais úteis em conversa estão no seu deck', `${tem} de ${PHRASAL.length}`, `Dos essenciais, você tem ${r.nota.essenciaisPhr}%. Um phrasal verb pode ter mais de um sentido: o site confere se ele aparece, não qual sentido a carta ensina.`);
  lista($('#lista', el), itens, { placeholder: 'Pesquise em inglês ou português (ex.: desistir)', selecoes: [
    { id: 'v', nome: 'Verbo', opcoes: contados(PHRASAL.map((p) => p.v)), testa: (x, v) => x.v === v }, { id: 'part', nome: 'Partícula', tudo: 'Todas', opcoes: contados(PHRASAL.flatMap((p) => p.p)), testa: (x, v) => x.part.includes(v) },
    { id: 'nivel', nome: 'Importância', tudo: 'Todas', opcoes: [[1, 'Essenciais'], [2, 'Muito usados'], [3, 'Para ir além']], testa: (x, v) => x.nivel === +v }, { id: 'sep', nome: 'Objeto', opcoes: [['s', 'Pode ficar no meio'], ['n', 'Fica sempre depois']], testa: (x, v) => x.sep === (v === 's') }], categorias: [['falta', 'Essenciais que faltam'], ['pouco', 'Outros que faltam'], ['ok', 'Já tem']].map(([id, t]) => ({ id, nome: `${t} (${itens.filter((x) => x.cat === id).length})` })) });
}
function expressoes(el, r) {
  const s = Object.fromEntries(SITUACOES);
  const itens = EXPRESSOES.map((e, i) => { const a = r.expressoes[i]; return { id: `e${i}`, filtro: { x: i }, nivel: e.nivel, titulo: e.en, uso: `${e.pt}${e.variacoes.length > 1 ? ` Também vale: ${e.nome.slice(1, 4).join('; ')}.` : ''}`, n: a.n, achados: a, cat: a.n ? 'ok' : 'falta', ordem: (a.n ? 2 : 0) + e.nivel, sit: e.sit, busca: `${e.nome.join(' ')} ${e.pt} ${s[e.sit]}` }; });
  el.innerHTML = cabLista('expressões e combinações comuns aparecem no seu deck', `${itens.filter((x) => x.n).length} de ${itens.length}`, 'São frases prontas e palavras que costumam andar juntas, como "make a decision". O site acha também com outras palavras no meio, em outro tempo ou com outra pessoa: "Do you need any help?" conta como "Do you need help".')
    .replace('<div id="lista">', `<section class="card entra"><div class="card-cab"><h2>Por situação</h2></div><ul class="partes sem-link">${SITUACOES.map(([id, nome]) => { const l = itens.filter((x) => x.sit === id), t = l.filter((x) => x.n).length, v = (t / l.length) * 100; return `<li><div><span class="parte-nome">${nome}</span>${barra(v, sinal(v)[0])}<b>${t} de ${l.length}</b></div></li>`; }).join('')}</ul></section><div id="lista">`);
  lista($('#lista', el), itens, { placeholder: 'Pesquise uma expressão', selecoes: [{ id: 'sit', nome: 'Situação', tudo: 'Todas', opcoes: SITUACOES, testa: (x, v) => x.sit === v }, { id: 'nivel', nome: 'Importância', tudo: 'Todas', opcoes: [[1, 'Mais usadas'], [2, 'Para ir além']], testa: (x, v) => x.nivel === +v }], categorias: [['falta', 'Faltam'], ['ok', 'Já tem']].map(([id, t]) => ({ id, nome: `${t} (${itens.filter((x) => x.cat === id).length})` })) });
}

/* ---------- Assuntos do dia a dia ---------- */
/* ---------- Conversa: a troca em tempo real ---------- */
function conversaViva(el, r) {
  const l = verTroca(r), ok = l.filter((x) => x.estado === 'ok').length, f = r.formato, c = r.cartas.analisadas, parte = (n) => `${num(n)} (${porc((n / c) * 100)})`;
  el.innerHTML = `${cabLista('partes da troca em tempo real estão bem treinadas', `${ok} de ${l.length}`, 'Saber frases prontas é metade da conversa. A outra metade é devolver a pergunta, reagir, seguir o assunto e ganhar tempo. Abra um item para ver suas cartas e frases para criar outras. Esta parte não entra na nota.')}
  <section class="card entra"><div class="card-cab"><h2>Formato das suas cartas</h2></div><dl class="fatos">${[['Terminam em pergunta', parte(f.perguntas)], ['Têm 12 palavras ou mais', parte(f.longas)], ['Têm 3 palavras ou menos', parte(f.curtas)], ['Têm contração (I\'m, don\'t, it\'s)', parte(f.contracoes)], ['Citam áudio no arquivo', num(f.audio)]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    <p class="nota-rodape">As porcentagens são sobre as ${num(c)} cartas analisadas, sem as repetidas. Frases curtas não são um problema: na conversa de verdade a maioria das falas é curta.${f.audio ? ' O TXT traz só o nome do áudio, então o site não consegue avaliar o som.' : ''}</p></section>
  <section class="card entra"><div class="card-cab"><h2>Como treinar com as cartas que você já tem</h2></div><ol class="passos"><li><b>Responda em voz alta</b><span>Quando a carta for uma pergunta, responda com algo seu antes de virar.</span></li><li><b>Devolva</b><span>Termine a resposta com "And you?", "What about you?" ou outra pergunta.</span></li><li><b>Não pare no silêncio</b><span>Se travar, use "Um...", "Let me think" ou "Well..." e continue em inglês.</span></li><li><b>Pratique com alguém</b><span>O deck guarda as frases. A velocidade vem de usar com outra pessoa.</span></li></ol></section>`;
  const caixa = $('#lista', el); caixa.className = 'sanfona';
  l.forEach((t) => caixa.appendChild(itemSanfona({ id: `t-${t.id}`, titulo: t.nome, termos: [], rotuloCat: t.n ? plural(t.n, 'carta', 'cartas') : 'Falta', corCat: LEITURA[t.estado][0], corpo: (box) => {
    const lista = (x) => `<ul class="exs">${x.map(([en, pt]) => `<li><span lang="en">${esc(en)}</span><small>${esc(pt)}</small></li>`).join('')}</ul>`, s = t.sugestoes;
    box.innerHTML = `<p>${t.uso} ${t.estado === 'ok' ? 'Seu deck já treina bem isto.' : `O site sugere pelo menos ${t.alvo} cartas.`}</p>${t.doDeck.length ? `<h4>No seu deck</h4>${lista(t.doDeck)}<button type="button" class="btn btn-sec btn-peq ver-cartas">${t.n === 1 ? 'Ver a carta' : `Ver as ${num(t.n)} cartas`}</button>` : ''}${s.length ? `<h4>Frases para criar cartas</h4>${lista(s)}<button type="button" class="btn btn-sec btn-peq copiar-frases">${icone('copiar')} Copiar cartas</button>` : ''}`;
    $('.ver-cartas', box)?.addEventListener('click', () => abrirCartas({ conversa: t.id })); $('.copiar-frases', box)?.addEventListener('click', () => copiar(s.map(([en, pt]) => `${en}\t${pt}`).join('\n'), 'Cartas copiadas'));
  } })));
}

function assuntos(el, r) {
  const l = lerAssuntos(r), bons = l.filter((a) => a.pct >= 70).length;
  el.innerHTML = cabLista('assuntos do dia a dia têm palavras suficientes no seu deck', `${bons} de ${l.length}`, 'O site confere de 20 a 27 palavras por assunto e considera suficiente ter 70% delas. Abra um assunto para ver o que falta e frases prontas para criar cartas. Esta parte não entra na nota.');
  const caixa = $('#lista', el); caixa.className = 'sanfona';
  l.forEach((a) => caixa.appendChild(itemSanfona({ id: a.id, titulo: a.nome, termos: [], rotuloCat: `${a.tem} de ${a.n} palavras`, corCat: sinal(a.pct)[0], corpo: (box) => {
    box.innerHTML = a.faltam.length ? `<h4>Palavras que faltam</h4><ul class="palavras">${a.faltam.map((w) => `<li><a lang="en" href="https://dictionary.cambridge.org/dictionary/english-portuguese/${w}" target="_blank" rel="noopener noreferrer">${w}</a></li>`).join('')}</ul>${a.sugestoes.length ? `<h4>Frases para criar cartas</h4><ul class="exs">${a.sugestoes.slice(0, 5).map(([en, pt]) => `<li><span lang="en">${esc(en)}</span><small>${esc(pt)}</small></li>`).join('')}</ul><button type="button" class="btn btn-sec btn-peq copiar-frases">${icone('copiar')} Copiar cartas</button>` : ''}` : `<p class="completo">${icone('check')} Você tem todas as palavras deste assunto.</p>`;
    $('.copiar-frases', box)?.addEventListener('click', () => copiar(a.sugestoes.slice(0, 5).map(([en, pt]) => `${en}\t${pt}`).join('\n'), 'Cartas copiadas'));
  } })));
}

/* ---------- Revisar cartas: só o que a pessoa escolheu ---------- */
const MAX = 60;
const vezes = (n) => plural(n, 'carta', 'cartas');
const listaPares = (l) => `<ul class="revisa">${l.slice(0, MAX).map((x) => `<li>${x}</li>`).join('')}</ul>`;
const en = (t) => `<span lang="en">${esc(t)}</span>`, dobra = (titulo, n, corpo) => (n ? `<details class="dobra"><summary>${titulo} <b>${num(n)}</b></summary>${corpo}${n > MAX ? `<p class="mini">Mostrando ${MAX} de ${num(n)}.</p>` : ''}</details>` : '');
const limpo = (t) => `<p class="completo">${icone('check')} ${t}</p>`;
const REVISAO = {
  repetidas(r) {
    const v = r.revisar, iguais = r.cartas.repetidas - v.nOutra, tudo = iguais + v.nOutra + v.nQuase + v.mesma.length;
    return ['Cartas repetidas', tudo ? 'Repetir não é erro quando o sentido muda. Veja cada caso antes de apagar.' : '', tudo
      ? dobra('Iguais, com a mesma tradução', iguais, listaPares(r.repetidos.map(en)))
        + dobra('Mesma frente, tradução diferente', v.nOutra, `<p class="mini">Pode ser outro sentido da mesma frase. Se for, vale manter.</p>${listaPares(v.outra.map(([a, b, c]) => `${en(a)}<small>${esc(b)}</small><small>${esc(c)}</small>`))}`)
        + dobra('Quase iguais no inglês', v.nQuase, `<p class="mini">Muda só uma palavra leve, como "the" ou "just", ou a forma curta, como "I'm" e "I am".</p>${listaPares(v.quase.map(([a, b, c]) => `${en(a)}${en(b)}<small>${esc(c)}</small>`))}`)
        + dobra('Mesma tradução, inglês diferente', v.mesma.length, `<p class="mini">São jeitos diferentes de dizer a mesma coisa. Uma dica no verso ajuda a saber qual é qual.</p>${listaPares(v.mesma.map((l) => l.map(en).join('')))}`)
      : limpo('Nenhuma carta repetida.')];
  },
  escrita(r) {
    const { ingles: i, portugues: p } = r.revisar, l = (x) => listaPares(x.map((e) => `<div class="troca"><s>${esc(e.de)}</s><b>${esc(e.para)}</b><em>${vezes(e.n)}</em></div><small>${esc(e.ex)}</small>`));
    return ['Acentos e escrita', i.length + p.length ? 'O site só aponta o que dá para conferir por regra. Confira a frase antes de mudar.' : '', i.length + p.length ? dobra('Português: acentos e escrita', p.length, l(p)) + dobra('Inglês: apóstrofos, acentos e escrita', i.length, l(i)) : limpo('Nenhum problema de acento ou escrita encontrado.')];
  },
};
function revisar(el, r) {
  const montarLista = () => {
    const pf = prefs(), caixa = $('#revisao', el); caixa.replaceChildren();
    const bloco = (titulo, texto, html) => { const s = document.createElement('section'); s.className = 'card'; s.innerHTML = `<div class="card-cab"><h2>${titulo}</h2></div>${texto ? `<p class="mini">${texto}</p>` : ''}${html}`; caixa.appendChild(s); return s; };
    if (pf.repetidas) bloco(...REVISAO.repetidas(r));
    if (pf.escrita) bloco(...REVISAO.escrita(r));
    if (pf.parecidas) {
      const l = PARECIDAS.map((p, i) => ({ p, i, a: r.parecidas[i], tem: r.parecidas[i].filter((x) => x.n).length })), metade = l.filter((x) => x.tem && x.tem < x.p.lados.length);
      const s = bloco('Parecidas, mas com outro sentido', `Seu deck mostra a diferença em ${l.filter((x) => x.tem === x.p.lados.length).length} de ${l.length} casos. ${metade.length ? `Em ${metade.length}, ele só tem um dos lados: uma carta com o outro ajuda a não confundir.` : ''}`, '');
      for (const [g, nome] of GRUPOS_PARECIDAS) {
        const d = document.createElement('details'); d.className = 'dobra'; const itens = l.filter((x) => x.p.grupo === g); d.innerHTML = `<summary>${nome} <b>${itens.length}</b></summary><div class="sanfona"></div>`; s.appendChild(d);
        itens.sort((a, b) => (a.tem === a.p.lados.length) - (b.tem === b.p.lados.length) || b.tem - a.tem).forEach((x) => d.lastChild.appendChild(itemSanfona({ id: `s${x.i}`, titulo: x.p.nome, termos: [], rotuloCat: x.tem === x.p.lados.length ? 'Tem todos' : x.tem ? `Tem ${x.tem} de ${x.p.lados.length}` : 'Nenhum', corCat: x.tem === x.p.lados.length ? 'verde' : x.tem ? 'amarelo' : '', corpo: (box) => lados(box, x.p.lados.map((k, j) => ({ ...k, n: x.a[j].n, seu: x.a[j].ex[0] }))) })));
      }
    }
    if (pf.sentidos) {
      const l = SENTIDOS.map((x, i) => ({ x, i, a: r.sentidos[i] })).filter(({ a }) => a.n), so = l.filter(({ a }) => a.tem.some((t) => !t));
      const s = bloco('Palavras com mais de um sentido', r.temTraducao ? (l.length ? `${so.length} de ${l.length} palavras do seu deck ainda têm um sentido comum sem carta. O site descobre o sentido pela tradução.` : 'Nenhuma das palavras conferidas está no seu deck.') : 'Para saber o sentido, o site precisa da tradução, e este arquivo não tem.', '');
      if (r.temTraducao && l.length) { const d = document.createElement('details'); d.className = 'dobra'; d.innerHTML = `<summary>Ver as palavras <b>${l.length}</b></summary><div class="sanfona"></div>`; s.appendChild(d);
        l.sort((a, b) => b.a.tem.filter((t) => !t).length - a.a.tem.filter((t) => !t).length).forEach(({ x, i, a }) => { const t = a.tem.filter(Boolean).length; d.lastChild.appendChild(itemSanfona({ id: `w${i}`, titulo: x.w, termos: [], rotuloCat: `${t} de ${x.sentidos.length} sentidos`, corCat: t === x.sentidos.length ? 'verde' : 'amarelo', corpo: (box) => lados(box, x.sentidos.map((k, j) => ({ ...k, n: a.tem[j], seu: a.ex[j] }))) })); }); }
    }
    if (!caixa.children.length) bloco('Nada escolhido', 'Marque acima o que você quer conferir nas suas cartas.', '');
  };
  el.innerHTML = `<section class="card entra">${escolhas('O que você quer conferir?')}<p class="nota-rodape">São avisos para você revisar. Eles não entram na nota, e a escolha vale também para o PDF.</p></section><div id="revisao" class="pilha"></div>`;
  ligarEscolhas(el, montarLista); montarLista();
}
/** Cada sentido com uma carta da pessoa ou, se não houver, um exemplo para copiar. */
function lados(box, l) {
  box.innerHTML = `<ul class="lados">${l.map((x) => `<li><div class="lado-cab"><b>${esc(x.nome)}</b>${pilula(x.n ? ['verde', vezes(x.n)] : ['vermelho', 'Falta'])}</div>${x.sig ? `<p>${esc(x.sig)}</p>` : ''}<p class="lado-ex"><span lang="en">${esc(x.seu ? x.seu[0] : x.ex)}</span><small>${esc(x.seu ? x.seu[1] : x.pt)}</small></p>${x.n ? '' : `<button type="button" class="btn btn-sec btn-peq">${icone('copiar')} Copiar carta</button>`}</li>`).join('')}</ul>`;
  const faltam = l.filter((x) => !x.n); $$('button', box).forEach((b, i) => b.addEventListener('click', () => copiar(`${faltam[i].ex}\t${faltam[i].pt}`, 'Carta copiada')));
}

/* ---------- O que melhorar ---------- */
function melhorar(el, r) {
  const pr = prioridades(r, DADOS), cs = cartoesSugeridos(r, DADOS);
  let qtd = Math.min(20, cs.length);
  el.innerHTML = `
  <section class="card entra"><div class="card-cab"><h2>${pr.length ? 'O que fazer, começando pelo que mais ajuda' : 'Nada urgente para mudar'}</h2></div>
    <div class="pdf-melhorias"><p>Leve tudo em um PDF: o plano e a lista completa do que falta, com exemplos e traduções.</p><button type="button" class="btn btn-primario" data-pdf="melhorias">${icone('download')} Baixar melhorias em PDF</button></div>
    ${pr.length ? `<ol class="passos plano">${pr.map((p) => `<li><b>${esc(p.titulo)}</b><span>${esc(p.texto)}</span>${p.aba ? `<a href="#${p.aba}">Ver a lista</a>` : ''}</li>`).join('')}</ol>` : '<p>Seu deck já cobre bem o que mais se usa em conversa. Continue revisando e acrescente frases do que você ouve e lê.</p>'}</section>
  ${cs.length ? `<section class="card entra"><div class="card-cab"><h2>Cartas prontas com o que falta</h2></div>
    <p class="mini">Frases curtas escolhidas para o seu deck: cada uma traz palavras, estruturas ou phrasal verbs que faltam nele, começando pelo que mais ajuda. Inglês na frente, português no verso.</p>
    <div class="prontas-barra"><div class="segmentos" role="group" aria-label="Quantidade de cartas">${[...new Set([10, 20, 50, cs.length].filter((n) => n <= cs.length))].map((n) => `<button type="button" data-qtd="${n}">${n === cs.length ? `Todas (${n})` : n}</button>`).join('')}</div>
      <div class="prontas-acoes"><button type="button" class="btn btn-primario" id="baixar-cartas">${icone('download')} Baixar para o Anki</button><button type="button" class="btn btn-sec" id="copiar-cartas">${icone('copiar')} Copiar</button></div></div>
    <ul class="prontas" id="prontas"></ul>
    <p class="nota-rodape">Para importar: no Anki, vá em Arquivo > Importar e escolha o arquivo baixado.</p></section>` : ''}`;
  if (!cs.length) return;
  const desenhar = () => {
    $$('[data-qtd]', el).forEach((b) => { const on = +b.dataset.qtd === qtd; b.classList.toggle('ativo', on); b.setAttribute('aria-pressed', on); });
    $('#prontas', el).innerHTML = cs.slice(0, qtd).map(([en, pt, m]) => `<li><span lang="en">${esc(en)}</span><span>${esc(pt)}</span><small>${esc(m)}</small></li>`).join('');
  };
  $$('[data-qtd]', el).forEach((b) => b.addEventListener('click', () => { qtd = +b.dataset.qtd; desenhar(); }));
  const txt = () => cs.slice(0, qtd).map(([en, pt]) => `${en}\t${pt}`).join('\n');
  $('#copiar-cartas', el).addEventListener('click', () => copiar(txt(), plural(qtd, 'carta copiada', 'cartas copiadas')));
  $('#baixar-cartas', el).addEventListener('click', () => { baixar('cartas-que-faltam.txt', `#separator:tab\n#html:false\n#tags:ingles-confortavel\n${txt()}\n`); aviso(plural(qtd, 'carta baixada', 'cartas baixadas')); });
  desenhar();
}

const DESENHO = { resultado: resumo, vocabulario, gramatica, 'phrasal-verbs': phrasal, expressoes, conversa: conversaViva, assuntos, 'minhas-cartas': minhasCartas, revisar, melhorar };
async function pdf(botao, r) {
  if (botao.disabled) return; botao.disabled = true; const antes = botao.innerHTML; botao.innerHTML = `${icone('reiniciar', 'girando')} Preparando o PDF`;
  try { const m = await import('../pdf/relatorio.js'); const { blob, nome } = await m.gerarPDF(r, { ...DADOS, prefs: prefs() }, botao.dataset.pdf === 'melhorias'); baixar(nome, blob); aviso('Relatório baixado'); } catch (e) { console.error(e); aviso('Não foi possível gerar o PDF. Recarregue a página e tente de novo.', 'erro', 5000); }
  botao.disabled = false; botao.innerHTML = antes;
}

export function montar(el, rota) {
  const r = resultado();
  if (!r) { trocar = null; el.innerHTML = `<div class="cab-pagina entra"><div><h1>Resultado</h1></div></div><div class="card entra">${vazio({ icone: 'estatisticas', titulo: 'Nenhum deck analisado ainda', texto: 'Envie o arquivo do seu deck e o resultado completo aparece aqui.', acao: `<a class="btn btn-primario" href="#analisar">${icone('upload')} Analisar meu deck</a>` })}</div>`; return; }
  const quando = new Date(r.quando).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  el.innerHTML = `
  <div class="cab-pagina cab-res entra"><div><h1>${esc(r.exemplo ? 'Deck de exemplo' : r.deck.replaceAll('::', ' › ') || r.nome.replace(/\.\w+$/, '') || 'Seu deck')}</h1><p class="sub">${plural(r.cartas.analisadas, 'carta analisada', 'cartas analisadas')} em ${quando}${r.exemplo ? '. Este é só um exemplo: <a href="#analisar">analise o seu</a>.' : ''}</p></div>
    <div class="cab-acoes"><button type="button" class="btn btn-sec" data-pdf>${icone('download')} Baixar PDF</button><a class="btn btn-fantasma" href="#analisar">${icone('upload')} Outro deck</a></div></div>
  <nav class="abas" aria-label="Partes do resultado">${ABAS.map(([id, t]) => `<a href="#${id}" data-aba="${id}">${t}</a>`).join('')}</nav>
  <div id="aba" class="aba"></div>`;
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-pdf]'); if (b) pdf(b, r); });
  trocar = (aba, rolar) => {
    desenho?.parar(); desenho = null;
    $$('[data-aba]', el).forEach((a) => { const on = a.dataset.aba === aba; a.classList.toggle('ativo', on); if (on) { a.setAttribute('aria-current', 'page'); const n = a.parentElement; n.scrollLeft = a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2; } else a.removeAttribute('aria-current'); });
    const alvo = $('#aba', el); alvo.replaceChildren(); alvo.dataset.aba = aba; DESENHO[aba](alvo, r); animarProgresso(alvo);
    if (rolar) { const y = $('.abas', el).getBoundingClientRect().top + scrollY - 70; if (scrollY > y) scrollTo({ top: y, behavior: 'instant' }); }
  };
  trocar(rota.aba);
}
export function trocarAba(aba) { if (!trocar) return false; trocar(aba, true); return true; }
export function desmontar() { desenho?.parar(); desenho = null; trocar = null; }
export function aoMudarPrefs() { desenho?.recolorir(); }
