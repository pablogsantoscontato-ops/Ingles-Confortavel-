/* Precisão: nada que já está no deck pode aparecer como "falta", e o que muda o sentido não pode ser confundido. */
import test from 'node:test'; import assert from 'node:assert/strict';
import { analisar, PHRASAL, EXPRESSOES, PARECIDAS } from '../js/analise/motor.js';
import { limpa } from '../js/analise/trechos.js'; import { ESTRUTURAS } from '../js/dados/gramatica.js'; import { TEMAS } from '../js/dados/temas.js';
import { cartoesSugeridos } from '../js/analise/veredito.js'; import { EXEMPLO } from '../js/dados/exemplo.js';

const um = (en) => analisar(`#separator:tab\n${en}\ttradução de teste para você\nThe of and\tnão é uma frase\nThe and of\tnão é para você`);
const nomes = (l, a) => l.filter((_, i) => a[i].n).map((e) => e.en || e.nome);
const exp = (en) => nomes(EXPRESSOES, um(en).expressoes), phr = (en) => nomes(PHRASAL, um(en).phrasal);

test('a carta do Pablo: "Do you need any help?" conta como "Do you need help"', () => assert.ok(exp("Do you need any help? I'm just browsing, thanks!").includes('Do you need help')));

const SIM = [
  ['Do you need some help with that?', 'Do you need help'], ['Does she need help?', 'Do you need help'], ['I made a really big mistake.', 'make a mistake'], ['We all make mistakes.', 'make a mistake'], ['That was the worst mistake I ever made.', 'make a mistake'],
  ['She took a long hot shower.', 'take a shower'], ['What decision did you make?', 'make a decision'], ["He doesn't pay much attention in class.", 'pay attention'], ['She has absolutely no idea.', 'I have no idea'],
  ["I'm really sorry to hear that.", "I'm sorry to hear that"], ["I really can't believe it.", "I can't believe"], ["We couldn't believe our eyes.", "I can't believe"], ["I'm not really sure about that.", "I'm not sure"], ["We're looking for a hotel.", "I'm looking for"],
  ["Are you looking for something?", "I'm looking for"], ['Would you please help me? Could you please help me with this?', 'Can you help me'], ['It was totally worth it.', "It's worth it"], ['You are absolutely right.', "You're right"],
  ["That makes a lot of sense.", 'That makes sense'], ['Do you have a minute? I had a great time.', 'have a good time'], ['We spent a lot of time together.', 'spend time'], ['He told me the whole truth.', 'tell the truth'], ['Can I ask you a quick question?', 'ask a question'],
  ['How was your weekend?', 'How was your day'], ["I'm so used to it.", 'be used to'], ['I see.', 'I see'], ['Oh, I see, thanks.', 'I see'], ['They changed their minds.', 'change my mind'], ['I do my homework every night.', 'do the dishes'],
  ["Hurry up! We're running really late.", "I'm running late"], ['Have a really good day!', 'Have a good...'], ['I got a new job last week.', 'get a job'], ['Have some fun!', 'Have fun'], ["It doesn't really matter.", "It doesn't matter"],
];
const NAO = [
  ['I see a dog.', 'I see'], ['Do you know where he is?', 'You know'], ["I don't agree with you.", 'I agree'], ["I don't think so.", 'I think so'], ['I arrived in time for dinner.', 'On time'], ['The bus is on time.', 'In time'],
  ['Me neither.', 'Me too'], ['I need to buy some help books.', 'Do you need help'], ['I would like to have a cold drink.', 'have a headache'], ['She used to smoke.', 'be used to'], ['Take your place, please.', 'take place'], ['It will take a long time.', 'take your time'],
  ["I'm good at math.", "I'm good"], ['There is not enough time to sleep.', 'In time'], ["I don't mind.", "I don't care"], ["He did not pay. Attention, please.", 'pay attention'], ['He made dinner after the mistake.', 'make a mistake'], ['Take me to the train.', 'take the bus'],
];
const semPonto = (s) => s.replace(/[?!.]+$/, '');
test('frases com palavras a mais, outro tempo ou outra pessoa contam', () => assert.deepEqual(SIM.filter(([f, e]) => !exp(f).map(semPonto).includes(semPonto(e))).map(([f, e]) => `${e}: ${f} → ${exp(f)}`), []));
test('o que muda o sentido não conta', () => assert.deepEqual(NAO.filter(([f, e]) => exp(f).map(semPonto).includes(semPonto(e))).map(([f, e]) => `${e}: ${f}`), []));
test('toda expressão citada em uma carta existe na lista', () => { const t = new Set(EXPRESSOES.map((e) => semPonto(e.en))); assert.deepEqual([...SIM, ...NAO].map((x) => semPonto(x[1])).filter((e) => !t.has(e)), []); });

test('phrasal verbs com objeto, nome ou advérbio no meio', () => {
  const sim = [['Can you turn the living room light off?', 'turn off'], ['I have to pick John up at five.', 'pick up'], ['Put your shoes on.', 'put on'], ['Listen carefully to me.', 'listen to'], ['I think a lot about you.', 'think about'], ['She took her coat off.', 'take off'], ['Turn the volume down, please.', 'turn down'], ["I'm really looking forward to it.", 'look forward to'], ['Calm yourself down.', 'calm down'], ['We talked more about it.', 'talk about'], ['Please write your name down.', 'write down'], ['He threw everything away.', 'throw away']];
  assert.deepEqual(sim.filter(([f, e]) => !phr(f).includes(e)).map(([f, e]) => `${e}: ${f} → ${phr(f)}`), []);
  const nao = [['Turn right on Main Street.', 'turn on'], ['I put the book on the table.', 'put on'], ['Take the box and go up.', 'take up'], ['I called my mom on Sunday.', 'call off'], ['She gave him the keys.', 'give back']];
  assert.deepEqual(nao.filter(([f, e]) => phr(f).includes(e)).map(([f, e]) => `${e}: ${f}`), []);
});

test('pares parecidos: cada exemplo cai só no seu lado', () => {
  const erros = [];
  PARECIDAS.forEach((p, i) => { assert.ok(p.lados.length >= 2, p.nome); p.lados.forEach((l, j) => { const r = um(l.ex).parecidas[i]; r.forEach((x, k) => { if (!!x.n !== (k === j)) erros.push(`${p.nome} / ${p.lados[k].nome}: "${l.ex}" ${x.n ? 'não devia' : 'devia'} contar`); }); }); });
  assert.deepEqual(erros, []);
});

test('nenhum item repetido nas listas', () => {
  const rep = (l) => l.filter((x, i) => l.indexOf(x) !== i);
  assert.deepEqual(rep(PHRASAL.map((p) => p.nome)), []); assert.deepEqual(rep(ESTRUTURAS.map((e) => e.id)), []); assert.deepEqual(rep(ESTRUTURAS.map((e) => e.nome)), []);
  assert.deepEqual(rep(EXPRESSOES.flatMap((e) => e.variacoes.map((v) => semPonto(limpa(v)).toLowerCase()))), []); assert.deepEqual(rep(PARECIDAS.map((p) => p.nome)), []);
  TEMAS.forEach((t) => assert.deepEqual(rep(t.palavras), [], t.id));
});

test('um item nunca falta e aparece ao mesmo tempo, e os números fecham', () => {
  const r = analisar(EXEMPLO);
  const tem = new Set(r.vocab.tem.map(([k]) => k)); assert.deepEqual(r.vocab.faltam.filter((k) => tem.has(k)), []); assert.equal(tem.size + r.vocab.faltam.length, 3000);
  for (const f of r.fontes) assert.ok(f.tem >= 0 && f.tem <= f.n && Math.abs(f.pct - (f.tem / f.n) * 100) < 1e-6);
  for (const g of [r.gramatica, r.phrasal, r.expressoes]) g.forEach((x) => { assert.equal(x.n > 0, x.ex.length > 0); if (x.perto) assert.equal(x.n, 0); });
  const c = r.cartas; assert.equal(c.analisadas + c.repetidas + c.outraLingua + c.semIngles, c.total);
  assert.deepEqual(analisar(EXEMPLO).nota, r.nota);
});

test('quem importa as sugestões não vê de novo o mesmo "falta"', () => {
  const r = analisar(EXEMPLO), cs = cartoesSugeridos(r, { PHRASAL }), r2 = analisar(`${EXEMPLO}\n${cs.map((c) => `${c[0]}\t${c[1]}`).join('\n')}`);
  const ja = new Set(cs.map((c) => c[0])); assert.deepEqual(PHRASAL.filter((p, i) => ja.has(p.ex) && !r2.phrasal[i].n).map((p) => p.nome), []);
  assert.deepEqual(cartoesSugeridos(r2, { PHRASAL }).filter((c) => ja.has(c[0])), []);
});

test('inglês em outro campo da nota também conta', () => {
  const r = analisar(Array.from({ length: 6 }, (_, i) => `I like the number ${i}\teu gosto do número que é ${i}\tDo you need any help with the bags?`).join('\n')); assert.ok(r.expressoes[EXPRESSOES.findIndex((e) => e.en.startsWith('Do you need help'))].n);
});

test('20 mil cartas em poucos segundos', () => {
  const base = EXEMPLO.split('\n').filter((l) => l[0] !== '#'), t = Array.from({ length: 20000 }, (_, i) => { const [a, b] = base[i % base.length].split('\t'); return `${a} Number ${i}.\t${b}`; }).join('\n');
  const r = analisar(t); console.log(`${r.cartas.analisadas} cartas em ${r.ms} ms`); assert.ok(r.ms < 12000);
});
