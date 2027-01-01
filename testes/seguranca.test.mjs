/* Segurança: nada de fora, nada executado, arquivos hostis não derrubam o site e dados guardados estragados são descartados. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
import { analisar } from '../js/analise/motor.js'; import { decodificar } from '../js/analise/arquivo.js'; import { indexar, pesquisar, pedacos } from '../js/analise/pesquisa.js'; import { prefsValidas, resultadoValido } from '../js/armazenamento.js'; import { EXEMPLO } from '../js/dados/exemplo.js';
const RAIZ = new URL('..', import.meta.url).pathname, ler = (f) => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const js = fs.readdirSync(path.join(RAIZ, 'js'), { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => [f, ler(`js/${f}`)]), html = ler('index.html');

test('a política de segurança bloqueia scripts de fora, envio de dados e formulários', () => {
  const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
  for (const p of ["default-src 'none'", "script-src 'self'", "connect-src 'none'", "form-action 'none'", "base-uri 'none'"]) assert.ok(csp.split('; ').includes(p), p);
  assert.ok(!/<script(?![^>]*\bsrc="js\/)/.test(html)); assert.ok(!/\son[a-z]+=/i.test(html)); assert.ok(!/(?:src|href)="(?:https?:)?\/\//.test(html));
});
test('o código não executa texto, não chama a internet e não abre links sem proteção', () => {
  for (const [f, t] of js) {
    assert.ok(!/\beval\(|new Function|document\.write|\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|importScripts|setTimeout\(\s*['"`]/.test(t), f);
    assert.ok(!/<[a-z][^>`]*\son(?:click|error|load|mouse[a-z]+|focus|input)=/i.test(t), f);
    for (const m of t.match(/target="_blank"[^>]*/g) || []) assert.ok(m.includes('noopener'), f);
  }
});
test('a biblioteca do PDF é a versão conferida, sem alteração', () => assert.equal(createHash('sha256').update(fs.readFileSync(path.join(RAIZ, 'vendor/jspdf.umd.min.js'))).digest('hex'), 'e6551fcdc32f09d6853b2c5126d18d01d9447e0da618a41a11ebeee0f6c20d54'));

const normal = (f) => { try { return f(); } catch (e) { if (!e.codigo) throw e; return null; } }; // só vale erro explicado para a pessoa
const sorte = (s) => (n) => (s = (s * 1103515245 + 12345) & 0x7fffffff) % n;
test('1.500 arquivos embaralhados: analisa ou explica, nunca quebra', () => {
  const r = sorte(7), P = ['\t', '\n', '\r', '"', '""', '#separator:', 'tab', '#deck column:', '99999999', '-1', 'constructor', '__proto__', 'the dog is', 'você não', '<img src=x onerror=alert(1)>', '</script>', '{{c1::', '}}', ',', ';', '|', '\u0000', '\u202e', '😀', '\ud800', '&#x110000;', 'if', 'would', 'have', '?', '.', "'s", "n't"];
  for (let n = 0; n < 1500; n++) { let x = ''; for (let j = r(60); j >= 0; j--) x += P[r(P.length)] + (r(2) ? ' ' : ''); normal(() => { const a = analisar(x); JSON.stringify(a); pesquisar(indexar(a.todas), x); pedacos(x, x, true); }); }
  for (let n = 0; n < 500; n++) { const b = new Uint8Array(r(300)).map(() => r(256)); normal(() => analisar(decodificar(b.buffer))); }
});
test('textos feitos para travar a análise terminam rápido', () => {
  for (const u of ['<', '<a ', '<script ', '{{c1::', '[sound:', '&#', '"', 'if i had ', 'the more ', 'would have ', 'not always ', 'get the so really very ', "a'", 'make a really very long ', 'if, ', 'is being very ']) {
    const t = Date.now(), v = u.repeat(Math.ceil(9000 / u.length)); normal(() => analisar(`#separator:tab\n${Array.from({ length: 10 }, (_, i) => `I think ${i} ${v} you are\tisso é uma frase para você`).join('\n')}`));
    assert.ok(Date.now() - t < 1500, `${u}: ${Date.now() - t} ms`);
  }
});
test('arquivo de 10 MB sem sentido não trava', () => { for (const u of ['\n', '"\t', '"""\t"a\n', 'a', 'if i had been would ']) { const t = Date.now(); normal(() => analisar(u.repeat(Math.floor(10485760 / u.length)))); assert.ok(Date.now() - t < 8000, JSON.stringify(u)); } });
test('nome do arquivo e do deck ficam sem marcas e sem letras invisíveis', () => { const r = analisar('#separator:tab\n#deck:<b onclick=x>Meu\u202e deck</b>\nThe dog is here\tO cão está aqui', { nome: 'a\u202etxt.exe<img src=x>.txt' }); assert.equal(r.deck, 'Meu deck'); assert.ok(!/[<>\u202e]/.test(r.nome)); });
test('preferências e resultado guardados: só entra o formato certo', () => {
  for (const x of [null, 5, 'x', [], { tema: '<b>', texto: 3, guardar: 'sim', __proto__: { a: 1 } }]) assert.deepEqual(prefsValidas(x), prefsValidas(null));
  assert.equal(prefsValidas({ tema: 'claro', guardar: false }).tema, 'claro'); assert.equal(prefsValidas({ guardar: false }).guardar, false);
  const { todas, ...r } = analisar(EXEMPLO), copia = () => JSON.parse(JSON.stringify(r)); assert.ok(resultadoValido(copia()));
  for (const estraga of [(x) => { x.versao = 1; }, (x) => { delete x.nota; }, (x) => { x.cartas.total = '<img src=x onerror=alert(1)>'; }, (x) => { x.phrasal[0].n = '<b>'; }, (x) => { x.vocab.faltam = null; }, (x) => { x.nota.momentos[0].nome = '<script>'; }, (x) => { x.quando = 'ontem'; }]) { const x = copia(); estraga(x); assert.ok(!resultadoValido(x), estraga.toString()); }
  for (const x of [null, 1, 'a', [], {}]) assert.ok(!resultadoValido(x));
});
