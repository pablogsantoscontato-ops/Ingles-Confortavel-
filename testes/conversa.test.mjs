/* Frases novas de conversa com a resposta certa: o que o site precisa ver (+) e o que não pode ver (-). Cada linha já foi um erro ou é uma armadilha. */
import test from 'node:test'; import assert from 'node:assert/strict';
import { analisar, PHRASAL, EXPRESSOES } from '../js/analise/motor.js'; import { ESTRUTURAS } from '../js/dados/gramatica.js';
const um = (en) => analisar(`#separator:tab\n${en}\ttradução de teste para você\nThe of and\tnão é uma frase\nThe and of\tnão é para você`);
const GRAMATICA = `I'd better get home before it gets dark.|had-better tempo|simple-past
I'd never seen anything like it.|past-perfect indefinidos|simple-past would
I'd never do that.|would|past-perfect
I have lived here since 2015.|present-perfect|simple-present
I've known her for ten years.|present-perfect|simple-present
He was given a second chance.|passiva to-be-passado|simple-present
He told me he was sick.|relato|simple-present
He's finished his homework already.|present-perfect|to-be
My brother's been sick.|present-perfect|to-be
What's he been up to lately?|present-perfect|to-be
She's gone to the store.|present-perfect|
It's made of wood.|passiva|present-perfect
The store is closed today.|to-be|passiva
My bike got stolen last night.|passiva|
I've got to get going.|obrigacao|
There must be a mistake.|deducao there-is|obrigacao
He must have missed the bus.|modal-passado|obrigacao
You must not tell anyone.|obrigacao|modal-passado
You shouldn't have said that.|modal-passado|relato
They said the flight was delayed.|relato|
He asked me if I was okay.|relato indiretas|cond-0 cond-1 cond-2
If you need anything, just call me.|cond-1|cond-0
If you heat ice, it melts.|cond-0|cond-1
If it hadn't rained, we would've gone.|cond-3|cond-2
You look as if you've seen a ghost.|present-perfect|cond-0 cond-1 cond-2 cond-3
How much does it cost?|perguntas-how simple-present|simple-past
Did John call?|perguntas-sim-nao simple-past|
Does your sister still live in Boston?|perguntas-sim-nao simple-present|
Who did you call?|perguntas-wh simple-past|pergunta-sujeito
What did the doctor say?|perguntas-wh|pergunta-sujeito
Who broke the window?|pergunta-sujeito simple-past|
Who has the keys?|pergunta-sujeito|
Have you ever been to Canada?|present-perfect|pedidos
Had you met before?|past-perfect|simple-past
I wish you were here.|wish|
I wish you a merry Christmas.||wish
By the time we got there, it was over.|tempo|relativas
Nobody knows.|simple-present|
My brother works at a bank.|simple-present|
I saw him leave.|simple-past|simple-present
You can't be serious!|deducao|simple-present
Don't be late.|pedidos|simple-present
There used to be a park here.|there-is used-to|
Didn't you use to live downtown?|used-to|
This knife is used to cut bread.||used-to be-used-to
It's getting better and better.|comparativo|
It's too expensive.|too-enough|
She sings really well too.||too-enough
How sweet of you!|exclamacao|
How nice is it?|perguntas-wh|exclamacao
Be careful.|pedidos|
Do your homework.|pedidos|
Work is hard.|to-be|pedidos
Work hard.|pedidos|
Talk to you later!||pedidos
He got me to sign the paper.|querer-que|
I'm interested in learning guitar.|gerundio|passiva
Whoever did this is in trouble.|whatever|`;
const falhas = (txt, ver) => txt.split('\n').flatMap((l) => { const [f, sim, nao] = l.split('|'), tem = ver(f); return [...sim.split(/[;]/).filter(Boolean).filter((x) => !tem.includes(x)).map((x) => `falta ${x}: ${f} → ${tem}`), ...nao.split(/[;]/).filter(Boolean).filter((x) => tem.includes(x)).map((x) => `sobra ${x}: ${f}`)]; });
test('gramática em frases reais de conversa', () => assert.deepEqual(falhas(GRAMATICA.replace(/\|.*/g, (r) => r.replaceAll(' ', ';')), (f) => um(f).gramatica.flatMap((g, i) => (g.n ? [ESTRUTURAS[i].id] : []))), []));
test('phrasal verb só quando o sentido não é literal', () => assert.deepEqual(falhas(`He ran into the house.||run into
I ran into the same problem.|run into|
He ran out of the building.||run out of
We ran out of milk.|run out of|
Look out the window.||look out
Look out!|look out|
Go on the trip with us.||go on
Go on without me.|go on|
I've got to go.||get to
Let's keep in touch, okay?||let in
Let us in!|let in|
She walked up the hill.||walk up
He looked at me and up at the clock.|look at|look up
The book on the table is mine.||book on`, (f) => um(f).phrasal.flatMap((g, i) => (g.n ? [PHRASAL[i].nome] : []))), []));
test('expressão parecida não conta no lugar da certa', () => assert.deepEqual(falhas(`I don't know.||Dunno
Dunno, ask him.|Dunno|
Let me help you.||Lemme
Take care of your sister.||Take care
Take care!|Take care|
I want a piece of cake.||Piece of cake
The test was a piece of cake.|Piece of cake|
I can't stand up straight.||I can't stand
I can't stand him.|I can't stand|
He ran into the house.||be into...
I have no idea.|I have no idea|have an idea
You know what I mean, right?||I mean
I'm in the middle of something.||I'm down
This knife is used to cut bread.||be used to
I'm used to the cold.|be used to|
It slipped my mind.|slip my mind|`, (f) => um(f).expressoes.flatMap((g, i) => (g.n ? [EXPRESSOES[i].en] : []))), []));
