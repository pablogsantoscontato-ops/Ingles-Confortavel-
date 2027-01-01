/* Aba "Minhas cartas": pesquisa e filtros dentro do deck enviado. */
import { icone } from '../icones.js';
import { $, $$, num, plural, copiar, baixar, aviso, vazio, debounce, esc } from '../ui.js';
import { lerCartas } from '../armazenamento.js';
import { indexar, pesquisar, pedacos, MARCA } from '../analise/pesquisa.js';
import { PHRASAL, EXPRESSOES } from '../analise/motor.js';
import { familiaDe } from '../analise/texto.js';
import { ESTRUTURAS } from '../dados/gramatica.js';
import { TEMAS } from '../dados/temas.js';

const TIPOS = [['frase', 'Frases'], ['pergunta', 'Perguntas'], ['solta', 'Uma palavra só'], ['repetida', 'Repetidas'], ['quase', 'Quase iguais'], ['outroSentido', 'Mesma frente, outra tradução'], ['escrita', 'Acentos ou escrita'], ['semTraducao', 'Sem tradução']];
let pedido = null; // filtro vindo de outra aba
/** Abre a aba já filtrada: { g }, { p } ou { x } com o número do item. */
export function abrirCartas(f) { pedido = f; location.hash = '#minhas-cartas'; }

export async function minhasCartas(el, r) {
  const inicial = pedido || {}; pedido = null;
  el.innerHTML = '<p class="mini" role="status">Abrindo suas cartas...</p>';
  const cartas = await lerCartas(r.quando);
  if (!el.firstChild || el.dataset.aba !== 'minhas-cartas') return; // a pessoa já trocou de aba
  if (!cartas) { el.innerHTML = `<div class="card">${vazio({ icone: 'cartas', titulo: 'Envie o deck de novo para pesquisar', texto: 'As cartas não estão guardadas neste navegador. O resto do resultado continua aqui.', acao: `<a class="btn btn-primario" href="#analisar">${icone('upload')} Enviar o deck</a>` })}</div>`; return; }
  const indice = indexar(cartas), temas = TEMAS.map((t) => new Set(t.palavras.map(familiaDe)));
  const conta = (k) => { const m = new Map(); for (const c of cartas) for (const i of c[k]) m.set(i, (m.get(i) || 0) + 1); return m; };
  const opcoes = (k, nomes) => { const m = conta(k); return [...m].map(([i, n]) => [i, nomes[i], n]).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR')).map(([i, t, n]) => `<option value="${i}">${esc(t)} (${num(n)})</option>`).join(''); };
  const escolha = (id, nome, html) => `<label class="campo-sel"><span>${nome}</span><select data-f="${id}"><option value="">Todas</option>${html}</select></label>`;
  const f = { q: '', lado: '', tipo: '', g: '', p: '', x: '', tema: '', ...Object.fromEntries(Object.entries(inicial).map(([k, v]) => [k, String(v)])) };
  const tipos = TIPOS.map(([id, t]) => [id, t, cartas.filter((c) => c[5] & MARCA[id]).length]).filter((x) => x[2]);
  let limite = 30, achadas = cartas;

  el.innerHTML = `<section class="card entra"><div class="card-cab"><h2>Pesquise nas suas cartas</h2></div>
    <div class="busca-campo">${icone('busca')}<input class="busca-input" id="mc-q" type="search" maxlength="120" placeholder="Palavra em inglês ou português" aria-label="Pesquisar nas suas cartas" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
    <p class="mini">"go" também acha "went" e "going". Para achar só a frase exata, use aspas: <span lang="en">"go to bed"</span>.</p>
    <div class="segmentos" role="group" aria-label="Onde procurar">${[['', 'Nos dois lados'], ['en', 'No inglês'], ['pt', 'No português']].map(([v, t]) => `<button type="button" data-lado="${v}">${t}</button>`).join('')}</div>
    <div class="busca-chips" role="group" aria-label="Tipo de carta"><button type="button" class="chip" data-tipo="">Tudo</button>${tipos.map(([id, t, n]) => `<button type="button" class="chip" data-tipo="${id}">${t} (${num(n)})</button>`).join('')}</div>
    <div class="selecoes">${escolha('g', 'Gramática', opcoes(2, ESTRUTURAS.map((e) => e.nome)))}${escolha('p', 'Phrasal verb', opcoes(3, PHRASAL.map((e) => e.nome)))}${escolha('x', 'Expressão', opcoes(4, EXPRESSOES.map((e) => e.en)))}<label class="campo-sel"><span>Assunto</span><select data-f="tema"><option value="">Todos</option>${TEMAS.map((t, i) => `<option value="${i}">${esc(t.nome)}</option>`).join('')}</select></label></div></section>
  <div class="mc-barra"><p role="status" id="mc-n"></p><div><button type="button" class="btn btn-fantasma btn-peq" id="mc-limpar">Limpar filtros</button><button type="button" class="btn btn-sec btn-peq" id="mc-copiar">${icone('copiar')} Copiar</button><button type="button" class="btn btn-sec btn-peq" id="mc-baixar">${icone('download')} Baixar estas cartas</button></div></div>
  <ul class="mc-lista" id="mc-lista"></ul><div class="ver-mais" id="mc-mais"></div>`;
  const q = $('#mc-q', el), lista = $('#mc-lista', el);
  const texto = (pai, t, ingles) => pedacos(t, f.q, ingles).forEach(([s, on]) => { if (!on) { pai.append(s); return; } const m = document.createElement('mark'); m.textContent = s; pai.append(m); });
  function desenhar(buscar = true) {
    if (buscar) achadas = pesquisar(indice, f.q, { lado: f.lado, marca: MARCA[f.tipo] || 0, g: f.g === '' ? -1 : +f.g, p: f.p === '' ? -1 : +f.p, x: f.x === '' ? -1 : +f.x, tema: f.tema === '' ? null : temas[+f.tema] });
    const filtrando = Object.values(f).some(Boolean);
    $('#mc-n', el).textContent = filtrando ? `${num(achadas.length)} de ${plural(cartas.length, 'carta', 'cartas')}` : plural(cartas.length, 'carta no deck', 'cartas no deck');
    $('#mc-limpar', el).hidden = !filtrando; $('#mc-copiar', el).disabled = $('#mc-baixar', el).disabled = !achadas.length;
    $$('[data-lado],[data-tipo]', el).forEach((b) => { const on = 'lado' in b.dataset ? f.lado === b.dataset.lado : f.tipo === b.dataset.tipo; b.classList.toggle('ativo', on); b.setAttribute('aria-pressed', on); });
    $$('[data-f]', el).forEach((s) => { s.value = f[s.dataset.f]; });
    lista.replaceChildren(...achadas.slice(0, limite).map((c) => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('small'); a.lang = 'en'; texto(a, c[0], true); li.append(a); if (c[1]) { texto(b, c[1], false); li.append(b); } return li; }));
    if (!achadas.length) { const li = document.createElement('li'); li.className = 'mc-nada'; li.textContent = 'Nenhuma carta encontrada. Tente outra palavra ou tire um filtro.'; lista.append(li); }
    const m = $('#mc-mais', el); m.innerHTML = achadas.length > limite ? `<button type="button" class="btn btn-sec">Ver mais (${num(achadas.length - limite)})</button>` : ''; m.firstChild?.addEventListener('click', () => { limite += 60; desenhar(false); });
  }
  const mudar = () => { limite = 30; desenhar(); };
  q.addEventListener('input', debounce(() => { f.q = q.value.trim(); mudar(); }, 150));
  el.firstChild.addEventListener('click', (e) => { const b = e.target.closest('[data-lado],[data-tipo]'); if (!b) return; if ('lado' in b.dataset) f.lado = b.dataset.lado; else f.tipo = b.dataset.tipo; mudar(); });
  $$('[data-f]', el).forEach((s) => s.addEventListener('change', () => { f[s.dataset.f] = s.value; mudar(); }));
  $('#mc-limpar', el).addEventListener('click', () => { for (const k in f) f[k] = ''; q.value = ''; mudar(); q.focus(); });
  const txt = () => achadas.map((c) => `${c[0]}\t${c[1]}`).join('\n');
  $('#mc-copiar', el).addEventListener('click', () => copiar(txt(), plural(achadas.length, 'carta copiada', 'cartas copiadas')));
  $('#mc-baixar', el).addEventListener('click', () => { baixar('minhas-cartas.txt', `#separator:tab\n#html:false\n${txt()}\n`); aviso(plural(achadas.length, 'carta baixada', 'cartas baixadas')); });
  desenhar();
}
