/* Revisão das cartas: acentos, escrita, repetidas, quase iguais e sentidos. */
import test from 'node:test'; import assert from 'node:assert/strict';
import { conferirIngles, conferirPortugues } from '../js/analise/escrita.js'; import { analisar, SENTIDOS, PARECIDAS, EXPRESSOES } from '../js/analise/motor.js';
import { EXEMPLO } from '../js/dados/exemplo.js'; import { TEMAS } from '../js/dados/temas.js'; import { ESTRUTURAS } from '../js/dados/gramatica.js'; import { PHRASAL_TXT } from '../js/dados/phrasal.js'; import { EXPRESSOES_TXT } from '../js/dados/expressoes.js';
const tem = (l, de, para) => l.some(([a, b]) => a === de && b === para);

test('português: acentos que faltam ou sobram', () => {
  for (const [f, de, para] of [['Voce nao precisa', 'voce', 'você'], ['Voce nao precisa', 'nao', 'não'], ['Ele esta trabalhando', 'esta', 'está'], ['Ela esta cansada', 'esta', 'está'], ['As vezes eu saio', 'as vezes', 'às vezes'], ['Uma informacao', 'informacao', 'informação'], ['Tive uma idéia', 'idéia', 'ideia'], ['O vôo atrasou', 'vôo', 'voo'], ['Isso e muito bom', 'e', 'é'], ['Porque você saiu?', 'porque', 'por que'], ['É so um jogo', 'so', 'só'], ['É impossivel', 'impossivel', 'impossível'], ['Fique tranqüilo', 'tranqüilo', 'tranquilo'], ['Da para ver', 'da para', 'dá para']])
    assert.ok(tem(conferirPortugues(f), de, para), `${f}: ${JSON.stringify(conferirPortugues(f))}`);
  for (const f of ['Esta casa é minha.', 'Você está aqui?', 'Gosto desta música esta semana.', 'Eu e ela saímos.', 'Não sei por que ele foi.', 'Vou fazê-la amanhã.', 'Porque eu quis.', 'Ele e a irmã', 'Que esta noite seja boa.', 'A casa da minha avó.', 'Saí porque estava cansado. Tudo bem?', 'Ele pratica esporte e duvida de tudo.', 'O livro é da Ana para você.']) assert.deepEqual(conferirPortugues(f), [], f);
});
test('inglês: apóstrofo, acento que não existe e erros comuns', () => {
  for (const [f, de, para] of [['I dont know', 'dont', "don't"], ['Its a dog', 'its', "it's"], ['You should of gone', 'could of', 'could have'], ['She is older then me', 'then', 'than'], ['i like it', 'i', 'I'], ['I don´t know', '´', "'"], ['I recieve it', 'recieve', 'receive'], ['This is fór you', 'fór', 'for'], ['Your welcome', 'your', "you're"]]) assert.ok(tem(conferirIngles(f), de, para), `${f}: ${JSON.stringify(conferirIngles(f))}`);
  for (const f of ["I don't know.", 'Let’s go to a café.', 'I live in São Paulo.', 'The dog ate its food.', 'Is this your right hand?', 'We ate, then left.', 'A naïve fiancé', "It's mine, I think."]) assert.deepEqual(conferirIngles(f), [], f);
});
test('todos os textos do próprio site passam na conferência', () => {
  const pares = [...EXEMPLO.split('\n').filter((l) => l[0] !== '#').map((l) => l.split('\t')), ...TEMAS.flatMap((t) => t.frases), ...ESTRUTURAS.map((e) => [e.ex, e.pt]), ...PHRASAL_TXT.split('\n').map((l) => l.split('|').slice(5)), ...EXPRESSOES.map((e) => ['', e.pt]), ...[].map((l) => ['', l.split('|')[2]]), ...PARECIDAS.flatMap((p) => p.lados.map((l) => [l.ex, l.pt])), ...SENTIDOS.flatMap((s) => s.sentidos.map((x) => [x.ex, x.pt]))];
  assert.ok(pares.length > 800); assert.deepEqual(pares.flatMap(([en, pt]) => [...conferirIngles(en).map((x) => [...x, en]), ...conferirPortugues(pt || '').map((x) => [...x, pt])]), []);
});
test('repetidas, quase iguais, mesma frente com outro sentido e mesma tradução', () => {
  const r = analisar(["I don't know\tEu não sei", "I don't know!\tEu não sei.", 'You are right\tVocê tem razão', "You're right\tVocê está certo", 'It is light\tEstá claro', 'It is light\tÉ leve', "I have no idea\tEu não sei", 'I want the red car\tQuero o carro vermelho'].join('\n'));
  assert.deepEqual(r.repetidos, ["I don't know!"]); assert.deepEqual(r.revisar.outra, [['It is light', 'Está claro', 'É leve']]); assert.equal(r.revisar.nQuase, 1); assert.deepEqual(r.revisar.mesma, [["I don't know", 'I have no idea']]); assert.equal(r.cartas.repetidas, 2);
});
test('sentidos: cada exemplo é reconhecido no próprio sentido, sem palavra repetida', () => {
  assert.equal(new Set(SENTIDOS.map((s) => s.w)).size, SENTIDOS.length); const f = SENTIDOS.flatMap((s) => s.formas); assert.equal(new Set(f).size, f.length); const erros = [];
  SENTIDOS.forEach((s, i) => s.sentidos.forEach((x, j) => { const r = analisar(`${x.ex}\t${x.pt}\nThe of and\tnão é uma frase\nThe and of\tnão é para você`); if (!r.sentidos[i].tem[j]) erros.push(`${s.w}: ${x.ex} / ${x.pt}`); })); assert.deepEqual(erros, []);
});
test('português sem acento no deck não atrapalha a análise', () => { const r = analisar('Do you need any help?\tVoce nao precisa de ajuda\nI am here now\tEu estou aqui agora entao'); assert.equal(r.cartas.analisadas, 2); assert.ok(r.revisar.portugues.some((x) => x.de === 'voce' && x.n === 1)); });
