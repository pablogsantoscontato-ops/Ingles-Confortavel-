/* Pesquisa dentro do deck e situações de conversa. */
import test from 'node:test'; import assert from 'node:assert/strict';
import { analisar, PHRASAL, EXPRESSOES } from '../js/analise/motor.js'; import { indexar, pesquisar, pedacos, MARCA } from '../js/analise/pesquisa.js';
import { ESTRUTURAS } from '../js/dados/gramatica.js'; import { EXEMPLO } from '../js/dados/exemplo.js'; import { MOMENTOS } from '../js/analise/conversa.js';
const r = analisar(['I went to bed early\tFui dormir cedo', "Don't give up!\tNão desista!", 'Are you going home?\tVocê vai para casa?', 'It is light\tEstá claro', 'It is light\tÉ leve', 'Dog\tCachorro', 'Dog\tcachorro', 'I dont know\tEu nao sei', 'Eu gosto de você\tisso não é inglês', 'I bought it\t'].join('\n'));
const i = indexar(r.todas), q = (t, f) => pesquisar(i, t, f).map((c) => c[0]);
test('acha todas as formas da palavra, sem ligar para acento', () => {
  assert.deepEqual(q('go'), ['I went to bed early', 'Are you going home?']); assert.deepEqual(q('não'), ["Don't give up!", 'I dont know']); assert.deepEqual(q("don't"), ["Don't give up!", 'I dont know']);
  assert.deepEqual(q('"to bed"'), ['I went to bed early']); assert.deepEqual(q('"bed to"'), []); assert.deepEqual(q('bed cedo'), ['I went to bed early']); assert.deepEqual(q('cedo', { lado: 'en' }), []); assert.deepEqual(q('<img onerror=1>'), []);
});
test('filtros por tipo, phrasal verb e gramática', () => {
  assert.equal(r.todas.length, 9); assert.equal(q('', { marca: MARCA.repetida }).length, 2); assert.equal(q('', { marca: MARCA.outroSentido }).length, 2); assert.deepEqual(q('', { marca: MARCA.pergunta }), ['Are you going home?']); assert.deepEqual(q('', { marca: MARCA.semTraducao }), ['I bought it']); assert.deepEqual(q('', { marca: MARCA.escrita }), ['I dont know']);
  assert.deepEqual(q('', { p: PHRASAL.findIndex((p) => p.nome === 'give up') }), ["Don't give up!"]);
});
test('o filtro mostra a mesma quantidade que a aba do item', () => {
  const e = analisar(EXEMPLO), unicas = e.todas.filter((c, k, l) => l.findIndex((d) => d[0].toLowerCase().replace(/\W/g, '') === c[0].toLowerCase().replace(/\W/g, '')) === k), x = indexar(unicas);
  const erros = []; for (const [k, l, n] of [['g', e.gramatica, ESTRUTURAS], ['p', e.phrasal, PHRASAL], ['x', e.expressoes, EXPRESSOES]]) l.forEach((a, j) => { const t = pesquisar(x, '', { [k]: j }).length; if (t !== a.n) erros.push([n[j].nome, a.n, t]); }); assert.deepEqual(erros, []);
});
test('o destaque não muda o texto', () => { for (const t of ["He's going, isn't he?", '<b>go</b> & went', '']) assert.equal(pedacos(t, 'go', true).map((p) => p[0]).join(''), t); });
test('situações de conversa: itens existem e os números fecham', () => {
  const ids = new Set(ESTRUTURAS.map((e) => e.id)); assert.deepEqual(MOMENTOS.flatMap((m) => m.gram).filter((g) => !ids.has(g)), []);
  const e = analisar(EXEMPLO).nota; assert.equal(e.momentos.length, 10); e.momentos.forEach((m) => assert.ok(m.pct >= 0 && m.pct <= 100 && (m.pct === 100) === (m.pct === 100 && !m.faltam.length))); assert.equal(e.prontos, e.momentos.filter((m) => m.pct >= 70).length);
  const tudo = analisar(Array.from({ length: 8 }, (_, k) => [...ESTRUTURAS.map((s) => [s.ex, s.pt]), ...PHRASAL.map((p) => [p.ex, p.pt]), ...EXPRESSOES.map((x) => [x.en.replace('...', ' day'), x.pt])].map(([a, b]) => `${a} Number ${k}.\t${b}`).join('\n')).join('\n')).nota; assert.ok(tudo.prontos === 10, JSON.stringify(tudo.momentos));
});
import { parentes } from '../js/analise/raizes.js'; import { PALAVRAS, familiaDe } from '../js/analise/texto.js';
test('palavras da mesma raiz: junta as certas e não junta as que só se parecem', () => {
  const l = (w) => parentes(familiaDe(w)).map((k) => PALAVRAS[k].w);
  for (const [a, b] of [['happy', 'unhappy'], ['happy', 'happiness'], ['help', 'helpful'], ['strong', 'strength'], ['teach', 'teacher'], ['decide', 'decision'], ['die', 'death'], ['possible', 'impossible'], ['important', 'importance']]) assert.ok(l(a).includes(b) && l(b).includes(a), `${a}: ${l(a)}`);
  for (const [a, b] of [['hard', 'hardly'], ['not', 'notion'], ['corn', 'corner'], ['sum', 'summer'], ['police', 'policy'], ['grave', 'gravity'], ['miss', 'dismiss'], ['final', 'finance'], ['port', 'portable'], ['char', 'charity'], ['numb', 'number'], ['bud', 'buddy']]) assert.ok(!l(a).includes(b), `${a}: ${l(a)}`);
});
test('modos de busca: família, palavra exata e mesma raiz; faixa de uso e phrasal verbs por verbo', () => {
  const r2 = analisar(['He is happy\tEle é feliz', 'She is unhappy\tEla é infeliz', 'I went home\tFui para casa', 'I go home\tVou para casa', 'The archaeologist is here\tO arqueólogo está aqui', 'I got up early\tAcordei cedo', 'We get along\tNós nos damos bem'].join('\n')), j = indexar(r2.todas), b = (t, f) => pesquisar(j, t, f).map((c) => c[0]);
  assert.deepEqual(b('happy'), ['He is happy']); assert.deepEqual(b('happy', { modo: 'raiz' }), ['He is happy', 'She is unhappy']); assert.deepEqual(b('go', { modo: 'exata' }), ['I go home']); assert.deepEqual(b('', { faixa: 3 }), ['The archaeologist is here']);
  assert.deepEqual(b('', { p: new Set(PHRASAL.flatMap((p, k) => (p.v === 'get' ? [k] : []))) }), ['I got up early', 'We get along']);
});
test('repertório mínimo', () => { assert.ok(PHRASAL.length >= 340 && EXPRESSOES.length >= 340 && ESTRUTURAS.length >= 76); });
