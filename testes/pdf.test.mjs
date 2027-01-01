/* Os dois PDFs saem inteiros, e o de melhorias traz tudo o que falta, sem o que a pessoa já tem. */
import test from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import * as M from '../js/analise/motor.js'; import { ESTRUTURAS } from '../js/dados/gramatica.js'; import { EXEMPLO } from '../js/dados/exemplo.js'; import { montarPDF, montarMelhorias, oQueMelhorar } from '../js/pdf/relatorio.js';
const copia = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pdf-')), 'jspdf.cjs'); fs.copyFileSync(new URL('../vendor/jspdf.umd.min.js', import.meta.url), copia); const { jsPDF } = createRequire(import.meta.url)(copia);
const r = M.analisar(EXEMPLO);
test('o PDF de melhorias lista tudo o que falta e nada do que já está bem', () => {
  const m = oQueMelhorar(r, M), n = (l) => l.filter((x) => !x.n).length;
  assert.equal(m.gramFalta.length, n(r.gramatica)); assert.ok(m.gramPouca.every((e) => e.n > 0 && e.n < M.ALVO_CARTAS[e.peso]));
  assert.equal(m.phrasal.flat().length, n(r.phrasal)); assert.equal(m.expressoes.flatMap((x) => x[1].flat()).length, n(r.expressoes)); assert.equal(m.faixas.flatMap((x) => x[1]).length, r.vocab.faltam.length);
  assert.equal(m.gramFalta.length + m.gramPouca.length + ESTRUTURAS.filter((e, i) => r.gramatica[i].n >= M.ALVO_CARTAS[e.peso]).length, ESTRUTURAS.length);
});
test('os dois PDFs são criados, com deck fraco e com uma carta só', async () => {
  for (const x of [r, M.analisar('#separator:tab\nThe dog is here\tO cão está aqui')]) for (const f of [montarPDF, montarMelhorias]) { const d = await f(x, { ...M }, jsPDF); assert.ok(d.getNumberOfPages() > 8); assert.ok(d.output('arraybuffer').byteLength > 50000); }
});
test('avisos desmarcados não entram no PDF de melhorias', async () => {
  const off = { repetidas: false, escrita: false, parecidas: false, sentidos: false }, a = await montarMelhorias(r, { ...M }, jsPDF), b = await montarMelhorias(r, { ...M, prefs: off }, jsPDF); assert.ok(b.getNumberOfPages() < a.getNumberOfPages());
});
