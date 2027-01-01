/* O que entra, o que é recusado, e a leitura dos formatos de exportação. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { conferirArquivo, decodificar, lerAnki, LIMITES } from '../js/analise/arquivo.js';
import { analisar } from '../js/analise/motor.js';
import { limparCampo } from '../js/analise/texto.js';

const b = (...x) => new Uint8Array(x.flatMap((v) => (typeof v === 'string' ? [...new TextEncoder().encode(v)] : v))).buffer;
const recusa = (f, codigo) => assert.throws(f, (e) => e.codigo === codigo, codigo);

test('recusa pelo nome e pelo tamanho', () => {
  recusa(() => conferirArquivo({ name: 'deck.apkg', size: 10 }), 'apkg');
  recusa(() => conferirArquivo({ name: 'foto.png', size: 10 }), 'tipo');
  recusa(() => conferirArquivo({ name: 'virus.txt.exe', size: 10 }), 'tipo');
  recusa(() => conferirArquivo({ name: 'deck.txt', size: 0 }), 'vazio');
  recusa(() => conferirArquivo({ name: 'deck.txt', size: LIMITES.bytes + 1 }), 'tamanho');
  conferirArquivo({ name: 'Meu Deck.TXT', size: 100 });
});
test('recusa arquivos disfarçados de .txt', () => {
  recusa(() => decodificar(b([0x50, 0x4b, 3, 4], 'x')), 'disfarce');
  recusa(() => decodificar(b('%PDF-1.7')), 'disfarce');
  recusa(() => decodificar(b('MZ', [0, 0, 0, 3])), 'disfarce');
  recusa(() => decodificar(new Uint8Array(5000).map((_, i) => (i * 7) % 31).buffer), 'binario');
});
test('lê UTF-8, UTF-16 e Windows-1252', () => {
  assert.equal(decodificar(b([0xef, 0xbb, 0xbf], 'não')), 'não');
  assert.equal(decodificar(new Uint8Array([0xff, 0xfe, 0x6e, 0, 0xe3, 0, 0x6f, 0]).buffer), 'não');
  assert.equal(decodificar(new Uint8Array([0x6e, 0xe3, 0x6f]).buffer), 'não');
});
test('limite de cartas', () => recusa(() => lerAnki('a\tb\n'.repeat(LIMITES.cartas + 1)), 'cartas'));
test('exportação completa do Anki, com colunas técnicas e aspas', () => {
  const t = '#separator:tab\n#html:true\n#guid column:1\n#notetype column:2\n#deck column:3\n#tags column:6\nab1\tBasic\tInglês\t"He said ""hi"" to me.<br>\nThen he left."\tEle disse oi para mim. Depois foi embora.\ttag\nab2\tBasic\tInglês\tI have to go.\tTenho que ir.\t\n';
  const r = lerAnki(t); assert.equal(r.linhas.length, 2); assert.equal(r.linhas[0][3], 'He said "hi" to me.<br>\nThen he left.');
  const a = analisar(t); assert.equal(a.cartas.analisadas, 2); assert.equal(a.deck, 'Inglês'); assert.equal(a.gramatica.at(-1) !== undefined, true);
});
const pares = [['I have to go to work now.', 'Eu tenho que ir para o trabalho agora.'], ['What are you doing here?', 'O que você está fazendo aqui?'], ['She is my sister, and he is my brother.', 'Ela é minha irmã e ele é meu irmão.'], ["I don't know what to do.", 'Não sei o que fazer.']];
test('inglês na frente ou no verso, e outros separadores', () => {
  const normal = analisar(pares.map((p) => p.join('\t')).join('\n'));
  assert.equal(normal.cartas.analisadas, 4); assert.equal(normal.invertido, false); assert.equal(normal.cartas.outraLingua, 0);
  const inv = analisar(pares.map(([a, c]) => `${c}\t${a}`).join('\n')); assert.equal(inv.invertido, true); assert.equal(inv.vocab.cobertura, normal.vocab.cobertura);
  const misto = analisar(pares.map(([a, c], i) => (i % 2 ? `${c}\t${a}` : `${a}\t${c}`)).join('\n')); assert.equal(misto.vocab.cobertura, normal.vocab.cobertura);
  assert.equal(analisar(pares.map((p) => p.join(';')).join('\n')).vocab.cobertura, normal.vocab.cobertura);
  assert.equal(analisar(pares.map((p) => p.map((x) => `"${x}"`).join(',')).join('\n')).vocab.cobertura, normal.vocab.cobertura);
  assert.equal(analisar(pares.map((p) => p.join(' - ')).join('\n')).vocab.cobertura, normal.vocab.cobertura);
});
test('sem inglês, avisa', () => recusa(() => analisar('eu não sei o que fazer\tvocê está em casa com a minha mãe'), 'ingles'));
test('código HTML vira texto sem efeito', () => {
  assert.equal(limparCampo('<script>alert(1)</script>Hi <b onclick="x()">the</b>re<img src=x onerror=alert(1)> [sound:a.mp3]&nbsp;{{c1::you::dica}}'), 'Hi there you');
});
test('cartas repetidas contam uma vez e palavrão não vira exemplo', () => {
  const r = analisar('I have to go.\tTenho que ir para casa.\nI have to go!\tTenho que ir.\nWhat the fuck are you doing?\tO que você está fazendo?');
  assert.equal(r.cartas.repetidas, 1); assert.equal(r.cartas.ofensivas, 1); assert.ok(!JSON.stringify({ ...r, todas: 0 }).includes('fuck'));
});
test('20 mil cartas longas em menos de 20 segundos', () => {
  const pal = 'the quick people who have been waiting for a better chance to get up and move on with their work if they could find out what was going on'.split(' ');
  const l = Array.from({ length: LIMITES.cartas }, (_, i) => `I${i % 2 ? ' think' : ' know'} ${Array.from({ length: 14 }, (_, k) => pal[(i * 31 + k * 7 + (i >> 5)) % pal.length]).join(' ')} ${String.fromCharCode(97 + i % 26, 97 + (i >> 3) % 26, 97 + (i >> 7) % 26)}.\tEu acho que você não está em casa ${i}.`).join('\n');
  const t0 = Date.now(); const r = analisar(l); assert.ok(r.cartas.analisadas > 10000); assert.ok(Date.now() - t0 < 20000, `${Date.now() - t0} ms`); console.log('tempo', Date.now() - t0, 'ms', r.cartas.analisadas);
});
test('arquivos feitos para travar terminam rápido', () => {
  const t0 = Date.now();
  for (const s of ['<'.repeat(9e5), '{{c1::'.repeat(1e5), '"'.repeat(9e5), '&#'.repeat(3e5), '<b '.repeat(3e5), ('a '.repeat(50) + '\n').repeat(3000), ' if had'.repeat(2e5), '"a""'.repeat(2e5)]) { try { analisar(`I have to go to the store.\tnão para você\n${s}`); } catch (e) { assert.ok(e.codigo, e.stack); } }
  assert.ok(Date.now() - t0 < 15000, `${Date.now() - t0} ms`);
});
