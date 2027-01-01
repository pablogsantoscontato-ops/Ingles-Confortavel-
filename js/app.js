/* Inicialização, menu e navegação. */
import { PAGINAS, lerRota } from './rotas.js';
import { icone, logo } from './icones.js';
import { $, $$, aplicarPreferenciasVisuais, escalonar, instalarOndulacao } from './ui.js';
import { prefs, salvarPrefs, apagarResultado } from './armazenamento.js';

let atual = null, modulo = null, vez = 0;

function montarMenu() {
  const grupos = {};
  PAGINAS.forEach((p) => (grupos[p.grupo] ||= []).push(p));
  $('#nav-lateral').innerHTML = Object.entries(grupos).map(([g, l]) => `<div class="nav-grupo"><span class="nav-grupo-titulo">${g}</span>
    ${l.map((p) => `<a class="nav-item" href="#${p.id}" data-pag="${p.id}">${icone(p.icone)}<span>${p.titulo}</span></a>`).join('')}</div>`).join('');
  const P = Object.fromEntries(PAGINAS.map((p) => [p.id, p]));
  const item = (p) => `<a class="bn-item" href="#${p.id}" data-pag="${p.id}">${icone(p.icone)}<span>${p.curto}</span></a>`;
  $('#barra-inferior').innerHTML = `${item(P.resultado)}${item(P.duvidas)}<a class="bn-acao" href="#analisar" data-pag="analisar" aria-label="Analisar deck">${icone('upload')}</a>${item(P.sobre)}
    <button class="bn-item" type="button" id="btn-mais" aria-haspopup="dialog" aria-expanded="false">${icone('grade')}<span>Mais</span></button>`;
  $('#folha-mais').innerHTML = `<div class="folha-alca" aria-hidden="true"></div><div class="folha-cab"><h2>Mais páginas</h2><button class="btn-icone" id="fechar-mais" type="button" aria-label="Fechar">${icone('x')}</button></div>
    <div class="folha-grade">${[P.fontes, P.termos, P.config].map((p) => `<a class="folha-item" href="#${p.id}" data-pag="${p.id}">${icone(p.icone)}<span>${p.titulo}</span></a>`).join('')}</div>
    <p class="credito">Criado por Pablo Gonçalves Santos, com a ajuda do Claude</p>`;
  $('#btn-mais').addEventListener('click', abrirMais);
  $('#fechar-mais').addEventListener('click', () => fecharMais(true));
  $('#folha-fundo').addEventListener('click', () => fecharMais(true));
  $('#folha-mais').addEventListener('click', (e) => { if (e.target.closest('.folha-item')) fecharMais(); });
  $('#folha-mais').addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const f = $$('a, button', e.currentTarget), i = f.indexOf(document.activeElement);
    e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  });
}
function abrirMais() {
  const f = $('#folha-mais'), fu = $('#folha-fundo'); f.hidden = fu.hidden = false;
  requestAnimationFrame(() => { f.classList.add('vis'); fu.classList.add('vis'); });
  $('#btn-mais').setAttribute('aria-expanded', 'true'); setTimeout(() => $('.folha-item', f).focus(), 50);
}
function fecharMais(devolver) {
  const f = $('#folha-mais'), fu = $('#folha-fundo'); if (f.hidden) return;
  f.classList.remove('vis'); fu.classList.remove('vis'); $('#btn-mais').setAttribute('aria-expanded', 'false');
  if (devolver) $('#btn-mais').focus();
  setTimeout(() => { f.hidden = fu.hidden = true; }, 260);
}
function rotuloTema() {
  const escuro = document.documentElement.dataset.tema !== 'claro', r = escuro ? 'Mudar para o modo claro' : 'Mudar para o modo escuro';
  $('#tema-pc').innerHTML = `${icone(escuro ? 'sol' : 'lua')}<span>${escuro ? 'Claro' : 'Escuro'}</span>`; $('#tema-movel').innerHTML = icone(escuro ? 'sol' : 'lua');
  for (const b of [$('#tema-pc'), $('#tema-movel')]) { b.title = r; b.setAttribute('aria-label', r); }
}

async function navegar() {
  const rota = lerRota(), minha = ++vez, main = $('#conteudo'), info = PAGINAS.find((p) => p.id === rota.id);
  fecharMais();
  $$('[data-pag]').forEach((a) => { const on = a.dataset.pag === rota.id; a.classList.toggle('ativo', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('#btn-mais').classList.toggle('ativo', ['config', 'termos', 'fontes'].includes(rota.id));
  $('#titulo-pc').textContent = $('#titulo-movel').textContent = info.titulo;
  document.title = rota.id === 'analisar' ? 'Inglês Confortável: analise seu deck do Anki' : `${info.titulo} · Inglês Confortável`;
  if (atual === rota.id && modulo?.trocarAba?.(rota.aba)) return; // troca de aba não redesenha a página inteira
  let mod;
  try { mod = await import(`./paginas/${rota.id}.js`); } catch (e) {
    console.error(e); main.innerHTML = '<div class="pagina"><div class="card"><h1>Não foi possível abrir esta página</h1><p>Confira sua internet e recarregue o site.</p></div></div>'; return;
  }
  if (minha !== vez) return;
  modulo?.desmontar?.();
  const raiz = document.createElement('div'); raiz.className = 'pagina'; main.replaceChildren(raiz);
  const mudou = atual !== rota.id; atual = rota.id; modulo = mod;
  try { await mod.montar(raiz, rota); } catch (e) { console.error(e); if (rota.id === 'resultado') apagarResultado(); raiz.innerHTML = '<div class="card"><h1>Algo deu errado nesta página</h1><p>Recarregue o site e envie o deck de novo. Se continuar, apague os dados em <a href="#config">Configurações</a>.</p></div>'; }
  escalonar(raiz);
  if (mudou) window.scrollTo({ top: 0, behavior: 'instant' });
}

aplicarPreferenciasVisuais();
$('#logo-pc').innerHTML = logo(36); $('#logo-movel').innerHTML = logo(34);
montarMenu(); rotuloTema(); instalarOndulacao();
const alternar = () => salvarPrefs({ tema: document.documentElement.dataset.tema === 'claro' ? 'escuro' : 'claro' });
$('#tema-pc').addEventListener('click', alternar); $('#tema-movel').addEventListener('click', alternar);
$('#pular').addEventListener('click', (e) => { e.preventDefault(); $('#conteudo').focus(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') fecharMais(true);
  if (e.key === '/' && !e.target.closest('input, textarea') && $('.busca-input')) { e.preventDefault(); $('.busca-input').focus(); }
});
// soltar um arquivo fora da caixa não pode trocar a página pelo arquivo
for (const t of ['dragover', 'drop']) window.addEventListener(t, (e) => e.preventDefault());
window.addEventListener('hashchange', navegar);
window.addEventListener('prefs', () => { aplicarPreferenciasVisuais(); rotuloTema(); modulo?.aoMudarPrefs?.(); });
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', () => { if (prefs().tema === 'sistema') window.dispatchEvent(new Event('prefs')); });
if (!window.emMoldura) navegar();
