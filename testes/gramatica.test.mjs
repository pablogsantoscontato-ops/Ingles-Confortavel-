/* Cada estrutura, phrasal verb e expressão precisa ser achada no próprio exemplo. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { analisar, PHRASAL, EXPRESSOES } from '../js/analise/motor.js';
import { limpa } from '../js/analise/trechos.js';
import { ESTRUTURAS } from '../js/dados/gramatica.js';

// duas cartas neutras só para o site reconhecer as colunas
const unico = (en) => analisar(`#separator:tab\n${en}\ttradução de teste para você\nThe of and\tnão é uma frase\nThe and of\tnão é para você`);
const ids = (en) => { const r = unico(en); return ESTRUTURAS.filter((_, i) => r.gramatica[i].n).map((e) => e.id); };
const phr = (en) => { const r = unico(en); return PHRASAL.filter((_, i) => r.phrasal[i].n).map((e) => e.nome); };

test('exemplo de cada estrutura é reconhecido', () => {
  const falhas = ESTRUTURAS.filter((e) => !ids(e.ex).includes(e.id)).map((e) => `${e.id}: ${e.ex} → ${ids(e.ex)}`);
  assert.deepEqual(falhas, []);
});
test('exemplo de cada phrasal verb é reconhecido', () => {
  assert.deepEqual(PHRASAL.filter((p) => !phr(p.ex).includes(p.nome)).map((p) => `${p.nome}: ${p.ex} → ${phr(p.ex)}`), []);
});
test('cada expressão é reconhecida', () => {
  const falhas = EXPRESSOES.filter((e, i) => !e.variacoes.every((v) => unico(limpa(v).replace('_', 'day')).expressoes[i].n)).map((e) => e.en);
  assert.deepEqual(falhas, []);
});

const SIM = [
  ['I called, but nobody answered.', 'causa'], ['I was asleep, when you called.', 'tempo'],
  ['If I were you, I would quit.', 'cond-2'], ["I'd go if I could.", 'cond-2'], ["If you had told me, I'd have helped.", 'cond-3'], ['I would have called you if I had known.', 'cond-3'],
  ['Call me if you need help.', 'cond-1'], ["If you don't hurry, you'll miss the bus.", 'cond-1'], ['If you heat ice, it melts.', 'cond-0'], ['If it rains, I get sad.', 'cond-0'],
  ['Have you ever been to Canada?', 'present-perfect'], ["He's been working a lot.", 'present-perfect-continuous'], ['She has never seen snow.', 'present-perfect'], ["They'd already left.", 'past-perfect'],
  ['Did your brother call?', 'perguntas-sim-nao'], ["Doesn't she live here?", 'perguntas-sim-nao'], ['How long have you been here?', 'perguntas-wh'],
  ['The flight was canceled.', 'passiva'], ['It was made in Brazil.', 'passiva'], ['My car is being repaired.', 'passiva'], ['You could have died!', 'modal-passado'],
  ['The man who called you is here.', 'relativas'], ["That's the book I bought.", 'relativas'], ["She's taller than me.", 'comparativo'], ["It's the most expensive one.", 'superlativo'],
  ["I'm used to waking up early.", 'be-used-to'], ['Did you use to live here?', 'used-to'], ['He told me that he was sick.', 'relato'], ['I got my hair cut.', 'causativo'],
  ['I went to the store.', 'simple-past'], ['He works a lot.', 'simple-present'], ['We were watching TV.', 'past-continuous'], ['Is there a bank near here?', 'there-is'],
  ['My mom called me yesterday.', 'simple-past'], ["I'm gonna call her.", 'going-to'], ["Don't touch it.", 'negativas'], ["He can't swim.", 'can'], ['Let me finish.', 'make-let'],
];
const NAO = [
  ['I wonder if he is home.', 'cond-0'], ["I don't know if she will come.", 'cond-1'], ["I'm going to the store.", 'going-to'], ['I have a dog.', 'present-perfect'], ["I've got a car.", 'present-perfect'],
  ['I am tired.', 'passiva'], ["I'm used to the cold.", 'used-to'], ['I used to smoke.', 'be-used-to'], ['She is nothing like me.', 'present-continuous'], ['I had lunch.', 'past-perfect'],
  ['Good morning, everyone.', 'present-continuous'], ['The king is here.', 'present-continuous'], ['I think that you are right.', 'relativas'], ['He took a rest.', 'superlativo'], ['Nice dog.', 'simple-present'],
  ['She is my sister.', 'comparativo'], ['If it rains, we will stay home.', 'cond-2'], ['If I had more money, I would travel.', 'cond-3'], ['You did it!', 'perguntas-sim-nao'], ['I have to go.', 'present-perfect'],
];
test('frases que têm a estrutura', () => assert.deepEqual(SIM.filter(([f, id]) => !ids(f).includes(id)).map(([f, id]) => `${id}: ${f} → ${ids(f)}`), []));
test('frases que não têm a estrutura', () => assert.deepEqual(NAO.filter(([f, id]) => ids(f).includes(id)).map(([f, id]) => `${id}: ${f}`), []));
test('phrasal verbs: objeto no meio, passado e falsos positivos', () => {
  assert.ok(phr('He turned the TV off.').includes('turn off'));
  assert.ok(phr('I left. She gave it back.').includes('give back'));
  assert.ok(phr('I picked my kids up at school.').includes('pick up'));
  assert.ok(!phr('Put it on the table.').includes('put on'));
  assert.ok(!phr('Get over here!').includes('get over'));
  assert.ok(!phr('She came up with a plan.').includes('come up'));
});
