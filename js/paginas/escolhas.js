/* O que a pessoa quer conferir além da nota. A mesma escolha vale na página inicial, no resultado, no PDF e nas configurações. */
import { $$ } from '../ui.js';
import { prefs, salvarPrefs } from '../armazenamento.js';
export const OPCIONAIS = [
  ['repetidas', 'Cartas repetidas', 'Iguais, quase iguais ou com a mesma tradução'],
  ['sentidos', 'Sentidos duplos', 'Palavras com mais de um sentido, como "right" e "light"'],
  ['parecidas', 'Palavras parecidas', 'Detalhes que mudam o sentido, como "used to" e "be used to"'],
  ['escrita', 'Acentos e escrita', 'Acentos do português, apóstrofos e erros comuns do inglês'],
];
export const escolhas = (titulo) => `<fieldset class="escolhas"><legend>${titulo}</legend><div>${OPCIONAIS.map(([k, t, d]) => `<label title="${d.replaceAll('"', '&quot;')}"><input type="checkbox" data-conferir="${k}"${prefs()[k] ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
export function ligarEscolhas(el, depois) {
  $$('[data-conferir]', el).forEach((i) => i.addEventListener('change', () => { salvarPrefs({ [i.dataset.conferir]: i.checked }); depois?.(); }));
}
