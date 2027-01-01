import test from 'node:test'; import assert from 'node:assert/strict';
import { analisar, FONTES } from '../js/analise/motor.js'; import { NGSL_FALADO } from '../js/dados/fontes.js'; import { OFENSIVAS } from '../js/dados/ofensivas.js';
test('listas de pesquisadores: tamanho, sem repetição e sem ofensas', () => {
  const n = Object.fromEntries(FONTES.map((f) => [f.id, f.palavras.length])); console.log(n);
  assert.equal(n.falado, 719); assert.ok(n.geral > 2800 && n.geral < 2870);
  for (const f of FONTES) { assert.equal(new Set(f.palavras).size, f.palavras.length, f.id); assert.deepEqual(f.palavras.filter((w) => OFENSIVAS.has(w)), [], f.id); }
});
test('um deck com a lista falada inteira marca 100%, e um deck curto marca pouco', () => {
  const r = analisar(NGSL_FALADO.split(' ').map((w) => `we say ${w} to you\tnós dizemos isso`).join('\n'));
  assert.equal(r.fontes[0].tem, 719, r.fontes[0].faltam.join(' ')); assert.ok(r.fontes[1].pct < 40);
  const p = analisar("I don't know what you want\tnão sei o que você quer"); assert.ok(p.fontes[0].pct < 3 && p.fontes[0].tem >= 5);
});
import { EXPRESSOES } from '../js/analise/motor.js';
test('combinações valem em todas as formas do verbo', () => {
  const r = analisar("She made a decision yesterday\tx\nHe's taking care of her\tx\nWe had lunch at home\tx"); const tem = EXPRESSOES.filter((_, i) => r.expressoes[i].n).map((e) => e.en);
  for (const e of ['make a decision', 'take care of', 'have breakfast']) assert.ok(tem.includes(e), `${e}: ${tem}`);
});
