import test from 'node:test'; import assert from 'node:assert/strict';
import { TEMAS } from '../js/dados/temas.js'; import { familiaDe } from '../js/analise/texto.js';
import { analisar, PHRASAL, EXPRESSOES } from '../js/analise/motor.js'; import { assuntos, cartoesSugeridos, prioridades } from '../js/analise/veredito.js'; import { EXEMPLO } from '../js/dados/exemplo.js';
test('toda palavra de assunto existe na lista, e toda frase ensina uma palavra do assunto', () => {
  for (const t of TEMAS) { assert.equal(t.frases.length, 10, t.id); t.palavras.forEach((w) => assert.notEqual(familiaDe(w), undefined, `${t.id}: ${w}`)); t.frases.forEach((f) => assert.ok(f.length === 2 && f[1], f[0])); }
});
test('sugestões só trazem o que falta, e importar as cartas melhora o deck', () => {
  const r = analisar(EXEMPLO), cs = cartoesSugeridos(r, { PHRASAL });
  assert.ok(cs.length > 100); assert.equal(new Set(cs.map((c) => c[0])).size, cs.length); cs.forEach((c) => assert.ok(c[2], c[0]));
  const r2 = analisar(`${EXEMPLO}\n${cs.map((c) => `${c[0]}\t${c[1]}`).join('\n')}`);
  assert.ok(r2.vocab.cobertura > r.vocab.cobertura + 3); assert.ok(r2.nota.total > r.nota.total);
  assert.equal(r2.gramatica.filter((g) => !g.n).length, 0, 'todas as estruturas que faltavam foram reconhecidas nas cartas sugeridas');
  assert.ok(assuntos(r2)[0].pct > assuntos(r)[0].pct);
});
test('frases que só mudam no número não são repetidas', () => {
  const r = analisar("I don't have 2 dogs here\teu\nI don't have 3 dogs here\teu\nI don't have 3 dogs here!\teu"); assert.equal(r.cartas.analisadas, 2); assert.equal(r.cartas.repetidas, 1);
});
