/* A troca em tempo real: devolver a pergunta, seguir, reagir, ganhar tempo, hesitar, emendar, fala reduzida e minidiálogos. */
import test from 'node:test'; import assert from 'node:assert/strict';
import { TROCA, lerTroca, bitTroca, verTroca } from '../js/analise/troca.js'; import { MARCA, indexar, pesquisar } from '../js/analise/pesquisa.js'; import { analisar } from '../js/analise/motor.js';
const ver = (t) => { const b = lerTroca(t); return TROCA.filter((_, i) => b & bitTroca(i)).map((x) => x.id); };
const falhas = (txt) => txt.split('\n').flatMap((l) => { const [f, q] = l.split(' => '), a = ver(f).sort().join(' '), b = (q || '').split(' ').filter(Boolean).sort().join(' '); return a === b ? [] : [`${f}: viu "${a}", certo "${b}"`]; });
test('frases de conversa reais, inclusive as citadas pelo Pablo', () => assert.deepEqual(falhas(`Let me think about that. => tempo
Give me a second. => tempo
Hold on a second. => tempo
Good question. => tempo
How long have you been living here? => seguir
What about it? => seguir
How about staying for dinner tonight? => seguir
What if we try again? => seguir
And then what? => seguir
Oh, really? => reagir
No problem at all. => reagir
Yeah, I'm good. => reagir
That’s awesome! => reagir
I'm gonna watch a movie tonight. => reduzida
I gotta finish this today. => reduzida
And you? => devolver
I'm good, and you? => devolver
What about you? => devolver
How about you, John? => devolver
What's yours? => devolver
Um, I'm not sure. => hesitar
It was, like, really good. => hesitar
Well, I guess so. => emendar
What do you do? I'm a teacher. => dialogo
- How are you? - Fine, thanks. And you? => devolver dialogo
A: Where are you from? B: I'm from Brazil. => dialogo`), []));
test('parecidas que não contam', () => assert.deepEqual(falhas(`It's between you and me.
This is for me and you.
How about you come over? => seguir
Things like that happen.
Do you like dogs?
Hold on to the rail.
Let me see your ID.
Do you know what he wants?
I mean it.
What are you doing? Are you okay?
You know what? I quit.
Nice to meet you.
I'm not really sure.
The umbrella is huge.
I see you every day.
She has a cool car.
So I left.
I have to go.`), []));
test('toda sugestão treina o próprio item e tem tradução', () => assert.deepEqual(TROCA.flatMap((t) => t.ex.filter(([en, pt]) => !pt || !ver(en).includes(t.id)).map(([en]) => `${t.id}: ${en}`)), []));
test('a análise conta, não sugere o que já existe e deixa filtrar', () => {
  TROCA.forEach((t, i) => assert.equal(MARCA[t.id], bitTroca(i), t.id));
  const r = analisar("#separator:tab\nI'm good, thanks. And you?\tEstou bem, obrigado. E você?\nI'm good, thanks. And you?\tEstou bem, obrigado. E você?\nWhere do you live?[sound:a.mp3]\tOnde você mora?\nI have a friend who lives in a small house near the beach in Brazil\tTenho um amigo que mora em uma casa pequena"), d = verTroca(r)[0];
  assert.equal(d.n, 1); assert.equal(d.estado, 'pouco'); assert.ok(!d.sugestoes.some(([en]) => en === "I'm good, thanks. And you?")); assert.deepEqual(r.formato, { perguntas: 2, longas: 1, curtas: 0, contracoes: 1, audio: 1 });
  assert.equal(pesquisar(indexar(r.todas), '', { marca2: MARCA.devolver }).length, 2);
});
test('textos feitos para travar terminam rápido', () => { for (const u of ['and you ', 'what? ', '- a ', 'how was your ', 'i . ', "that's so ", 'A: ', ', like']) { const t = Date.now(); for (let i = 0; i < 20; i++) lerTroca(u.repeat(Math.ceil(2000 / u.length))); assert.ok(Date.now() - t < 1000, `${u} ${Date.now() - t}`); } });
