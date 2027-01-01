/* Configurações: aparência, animações e dados guardados no navegador. */
import { icone } from '../icones.js';
import { $, $$, aviso, confirmar } from '../ui.js';
import { OPCIONAIS, ligarEscolhas } from './escolhas.js';
import { prefs, salvarPrefs, resultado, apagarResultado, apagarTudo } from '../armazenamento.js';

const OPCOES = {
  tema: ['Tema', 'Claro, escuro ou igual ao do aparelho', [['claro', 'Claro'], ['escuro', 'Escuro'], ['sistema', 'Do aparelho']]],
  texto: ['Tamanho da fonte', 'Aumenta as letras e os botões em todo o site', [['normal', 'Normal'], ['grande', 'Grande'], ['enorme', 'Muito grande']]],
  animacoes: ['Animações', 'Reduza ou desligue os movimentos', [['normais', 'Normais'], ['reduzidas', 'Reduzidas'], ['desligadas', 'Desligadas']]],
};
const linha = (k, [t, d, ops]) => `<div class="alternar"><div><b id="l-${k}">${t}</b><small>${d}</small></div><div class="segmentos" role="group" aria-labelledby="l-${k}" data-pref="${k}">${ops.map(([v, r]) => `<button type="button" data-v="${v}">${r}</button>`).join('')}</div></div>`;

export function montar(el) {
  el.innerHTML = `<div class="cab-pagina entra"><div><h1>Configurações</h1><p class="sub">As mudanças valem na hora e ficam salvas neste navegador.</p></div></div>
  <div class="grade grade-2">
    <section class="card entra"><div class="card-cab"><h2>${icone('config')} Aparência</h2></div>${Object.entries(OPCOES).map(([k, o]) => linha(k, o)).join('')}<p class="amostra"><span lang="en">I'm getting used to it.</span><small>Estou me acostumando com isso.</small></p></section>
    <section class="card entra"><div class="card-cab"><h2>${icone('cartas')} O que conferir nas cartas</h2></div>${OPCIONAIS.map(([k, t, d]) => `<div class="alternar"><div><b>${t}</b><small>${d}</small></div><label class="interruptor"><input type="checkbox" data-conferir="${k}" aria-label="${t}"><span></span></label></div>`).join('')}<p class="mini">Aparece na aba Revisar cartas e no PDF. Não muda a nota.</p></section>
    <section class="card entra"><div class="card-cab"><h2>${icone('dados')} Seus dados neste navegador</h2></div>
      <div class="alternar"><div><b>Guardar o último resultado</b><small>Para você abrir de novo sem reenviar o arquivo</small></div><label class="interruptor"><input type="checkbox" id="guardar" aria-label="Guardar o último resultado"><span></span></label></div>
      <div class="alternar"><div><b>Apagar o resultado</b><small>Mantém suas preferências</small></div><button type="button" class="btn btn-sec btn-peq" id="ap-res">${icone('lixo')} Apagar resultado</button></div>
      <div class="alternar"><div><b>Apagar tudo</b><small>Resultado e preferências. O site volta ao começo</small></div><button type="button" class="btn btn-perigo btn-peq" id="ap-tudo">${icone('lixo')} Apagar tudo</button></div>
      <p class="mini">Seus dados ficam só aqui. Nada é enviado para a internet.</p></section>
  </div>`;
  const marcar = () => {
    $$('[data-pref]', el).forEach((g) => $$('button', g).forEach((b) => { const on = prefs()[g.dataset.pref] === b.dataset.v; b.classList.toggle('ativo', on); b.setAttribute('aria-pressed', on); }));
    $$('[data-conferir]', el).forEach((i) => { i.checked = prefs()[i.dataset.conferir]; }); $('#guardar', el).checked = prefs().guardar; $('#ap-res', el).disabled = !resultado();
  };
  $$('[data-pref]', el).forEach((g) => g.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) { salvarPrefs({ [g.dataset.pref]: b.dataset.v }); } }));
  $('#guardar', el).addEventListener('change', (e) => { salvarPrefs({ guardar: e.target.checked }); aviso(e.target.checked ? 'O resultado vai ficar guardado' : 'O resultado não fica mais guardado'); });
  $('#ap-res', el).addEventListener('click', async () => { if (await confirmar({ titulo: 'Apagar o resultado?', texto: 'Para ver de novo, será preciso enviar o arquivo outra vez.', ok: 'Apagar resultado', perigo: true })) { apagarResultado(); marcar(); aviso('Resultado apagado'); } });
  $('#ap-tudo', el).addEventListener('click', async () => { if (await confirmar({ titulo: 'Apagar tudo deste navegador?', texto: 'O último resultado e suas preferências serão apagados. Não dá para desfazer.', ok: 'Apagar tudo', perigo: true })) { apagarTudo(); aviso('Dados apagados'); } });
  ligarEscolhas(el); atualizar = marcar; marcar();
}
let atualizar = null;
export function aoMudarPrefs() { atualizar?.(); }
export function desmontar() { atualizar = null; }
