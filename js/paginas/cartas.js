/* Aba "Minhas cartas": pesquisa e filtros dentro do deck enviado. */
import { icone } from '../icones.js';
import { $, $$, num, plural, copiar, baixar, aviso, vazio, debounce, esc } from '../ui.js';
import { lerCartas } from '../armazenamento.js';
import { indexar, pesquisar, pedacos, MARCA } from '../analise/pesquisa.js';
import { PHRASAL, EXPRESSOES } from '../analise/motor.js';
import { familiaDe } from '../analise/texto.js';
import { ESTRUTURAS } from '../dados/gramatica.js';
import { TROCA } from '../analise/troca.js';
import { TEMAS } from '../dados/temas.js';

const TIPOS = [['frase', 'Frases'], ['pergunta', 'Perguntas'], ['solta', 'Uma palavra só'], ['repetida', 'Repetidas'], ['quase', 'Quase iguais'], ['outroSentido', 'Mesma frente, outra tradução'], ['escrita', 'Acentos ou escrita'], ['semTraducao', 'Sem tradução']];
const CONVERSA = TROCA.map((t) => [t.id, t.nome]);
const MODOS = [['', 'Toda a família', '"go" também acha "went" e "going". Para uma frase exata, use aspas: "go to bed".'], ['exata', 'Só a palavra exata', '"go" acha só "go", sem "went" nem "going".'], ['raiz', 'Mesma raiz', '"happy" também acha "unhappy", "happily" e "happiness".']];
let pedido = null; // filtro vindo de outra aba
/** Abre a aba já filtrada: { g }, { p } ou { x } com o número do item, { q, modo } para uma palavra, ou { conversa } para um item da troca. */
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
  const porVerbo = new Map(); for (const [k, n] of [...conta(3)].sort((a, b) => PHRASAL[a[0]].nome.localeCompare(PHRASAL[b[0]].nome))) { const v = PHRASAL[k].v; if (!porVerbo.has(v)) porVerbo.set(v, []); porVerbo.get(v).push([k, n]); }
  const phr = `<option value="v:">Qualquer phrasal verb</option>${[...porVerbo].map(([v, l]) => `<optgroup label="${v}">${l.length > 1 ? `<option value="v:${v}">Todos com ${v}</option>` : ''}${l.map(([k, n]) => `<option value="${k}">${PHRASAL[k].nome} (${num(n)})</option>`).join('')}</optgroup>`).join('')}`;
  const qualP = (v) => (v === '' ? -1 : v.startsWith('v:') ? new Set(PHRASAL.flatMap((p, i) => (v === 'v:' || p.v === v.slice(2) ? [i] : []))) : +v);
  const f = { q: '', lado: '', modo: '', faixa: '', conversa: '', tipo: '', g: '', p: '', x: '', tema: '', ...Object.fromEntries(Object.entries(inicial).map(([k, v]) => [k, String(v)])) };
  const tipos = TIPOS.map(([id, t]) => [id, t, cartas.filter((c) => c[5] & MARCA[id]).length]).filter((x) => x[2]);
  let limite = 30, achadas = cartas;

  el.innerHTML = `<section class="card entra"><div class="card-cab"><h2>Pesquise nas suas cartas</h2></div>
    <div class="busca-campo">${icone('busca')}<input class="busca-input" id="mc-q" type="search" maxlength="120" placeholder="Palavra em inglês ou português" aria-label="Pesquisar nas suas cartas" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
    <p class="mini" id="mc-dica"></p>
    <div class="segmentos" role="group" aria-label="Como procurar a palavra">${MODOS.map(([v, t]) => `<button type="button" data-modo="${v}">${t}</button>`).join('')}</div>
    <div class="segmentos" role="group" aria-label="Onde procurar">${[['', 'Nos dois lados'], ['en', 'No inglês'], ['pt', 'No português']].map(([v, t]) => `<button type="button" data-lado="${v}">${t}</button>`).join('')}</div>
    <div class="busca-chips" role="group" aria-label="Tipo de carta"><button type="button" class="chip" data-tipo="">Tudo</button>${tipos.map(([id, t, n]) => `<button type="button" class="chip" data-tipo="${id}">${t} (${num(n)})</button>`).join('')}</div>
    <div class="selecoes">${escolha('g', 'Gramática', opcoes(2, ESTRUTURAS.map((e) => e.nome)))}${escolha('p', 'Phrasal verb', phr)}${escolha('x', 'Expressão', opcoes(4, EXPRESSOES.map((e) => e.en)))}<label class="campo-sel"><span>Assunto</span><select data-f="tema"><option value="">Todos</option>${TEMAS.map((t, i) => `<option value="${i}">${esc(t.nome)}</option>`).join('')}</select></label><label class="campo-sel"><span>Conversa</span><select data-f="conversa"><option value="">Todas</option>${CONVERSA.map(([id, t]) => [id, t, cartas.filter((c) => c[5] & MARCA[id]).length]).filter((x) => x[2]).map(([id, t, n]) => `<option value="${id}">${t} (${num(n)})</option>`).join('')}</select></label><label class="campo-sel"><span>Palavras da carta</span><select data-f="faixa"><option value="">Qualquer</option><option value="1">Só palavras muito usadas (até 1.000)</option><option value="2">Com palavra de 1.001 a 3.000</option><option value="3">Com palavra mais rara</option></select></label></div></section>
  <div class="mc-barra"><p role="status" id="mc-n"></p><div><button type="button" class="btn btn-fantasma btn-peq" id="mc-limpar">Limpar filtros</button><button type="button" class="btn btn-sec btn-peq" id="mc-copiar">${icone('copiar')} Copiar</button><button type="button" class="btn btn-sec btn-peq" id="mc-baixar">${icone('download')} Baixar estas cartas</button></div></div>
  <ul class="mc-lista" id="mc-lista"></ul><div class="ver-mais" id="mc-mais"></div>`;
  const q = $('#mc-q', el), lista = $('#mc-lista', el);
  const texto = (pai, t, ingles) => pedacos(t, f.q, ingles, f.modo || 'familia').forEach(([s, on]) => { if (!on) { pai.append(s); return; } const m = document.createElement('mark'); m.textContent = s; pai.append(m); });
  function desenhar(buscar = true) {
    if (buscar) achadas = pesquisar(indice, f.q, { lado: f.lado, modo: f.modo || 'familia', faixa: +f.faixa, marca: MARCA[f.tipo] || 0, marca2: MARCA[f.conversa] || 0, g: f.g === '' ? -1 : +f.g, p: qualP(f.p), x: f.x === '' ? -1 : +f.x, tema: f.tema === '' ? null : temas[+f.tema] });
    const filtrando = Object.values(f).some(Boolean);
    $('#mc-n', el).textContent = filtrando ? `${num(achadas.length)} de ${plural(cartas.length, 'carta', 'cartas')}` : plural(cartas.length, 'carta no deck', 'cartas no deck');
    $('#mc-limpar', el).hidden = !filtrando; $('#mc-copiar', el).disabled = $('#mc-baixar', el).disabled = !achadas.length;
    $('#mc-dica', el).textContent = MODOS.find(([v]) => v === f.modo)[2];
    $$('[data-lado],[data-tipo],[data-modo]', el).forEach((b) => { const k = ['lado', 'tipo', 'modo'].find((x) => x in b.dataset), on = f[k] === b.dataset[k]; b.classList.toggle('ativo', on); b.setAttribute('aria-pressed', on); });
    $$('[data-f]', el).forEach((s) => { s.value = f[s.dataset.f]; });
    lista.replaceChildren(...achadas.slice(0, limite).map((c) => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('small'); a.lang = 'en'; texto(a, c[0], true); li.append(a); if (c[1]) { texto(b, c[1], false); li.append(b); } return li; }));
    if (!achadas.length) { const li = document.createElement('li'); li.className = 'mc-nada'; li.textContent = 'Nenhuma carta encontrada. Tente outra palavra ou tire um filtro.'; lista.append(li); }
    const m = $('#mc-mais', el); m.innerHTML = achadas.length > limite ? `<button type="button" class="btn btn-sec">Ver mais (${num(achadas.length - limite)})</button>` : ''; m.firstChild?.addEventListener('click', () => { limite += 60; desenhar(false); });
  }
  const mudar = () => { limite = 30; desenhar(); };
  q.addEventListener('input', debounce(() => { f.q = q.value.trim(); mudar(); }, 150));
  el.firstChild.addEventListener('click', (e) => { const b = e.target.closest('[data-lado],[data-tipo],[data-modo]'); if (!b) return; const k = ['lado', 'tipo', 'modo'].find((x) => x in b.dataset); f[k] = b.dataset[k]; mudar(); });
  $$('[data-f]', el).forEach((s) => s.addEventListener('change', () => { f[s.dataset.f] = s.value; mudar(); }));
  $('#mc-limpar', el).addEventListener('click', () => { for (const k in f) f[k] = ''; q.value = ''; mudar(); q.focus(); });
  const txt = () => achadas.map((c) => `${c[0]}\t${c[1]}`).join('\n');
  $('#mc-copiar', el).addEventListener('click', () => copiar(txt(), plural(achadas.length, 'carta copiada', 'cartas copiadas')));
  $('#mc-baixar', el).addEventListener('click', () => { baixar('minhas-cartas.txt', `#separator:tab\n#html:false\n${txt()}\n`); aviso(plural(achadas.length, 'carta baixada', 'cartas baixadas')); });
  q.value = f.q; desenhar();
}
