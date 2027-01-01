/* Expressões prontas de conversa. id da situação|expressão (variações separadas por ;)|tradução. "_" vale por uma palavra qualquer. "~" aceita todas as formas do verbo (make, makes, made, making). */
export const SITUACOES = [
  ['abrir', 'Cumprimentar e se despedir'], ['reagir', 'Reagir ao que a pessoa disse'], ['tempo', 'Ganhar tempo e se explicar'],
  ['pedir', 'Pedir, oferecer e agradecer'], ['opinar', 'Dar opinião e concordar'], ['rotina', 'Falar do dia a dia'], ['informal', 'Inglês informal falado'],
  ['combina', 'Palavras que andam juntas'],
];
export const EXPRESSOES_TXT = `abrir|How are you?;How are you doing;How have you been|Como você está?
abrir|What's up?|E aí?
abrir|How's it going?;How is everything;How are things;How have things been|Como vão as coisas?
abrir|Nice to meet you;Good to meet you;Pleased to meet you|Prazer em te conhecer.
abrir|Long time no see|Quanto tempo!
abrir|See you later;See you tomorrow;See you soon;See you then|Até mais.
abrir|Take care|Se cuida.
abrir|Have a good _;Have a nice _;Have a great _|Tenha um bom dia.
abrir|I have to go;I gotta go;I've got to go;I should get going|Tenho que ir.
abrir|Good morning;Good afternoon;Good evening|Bom dia.
reagir|That's great;That's awesome;That's amazing;Sounds great;Sounds good|Que ótimo!
reagir|No way|Não acredito! De jeito nenhum!
reagir|Are you serious?;Are you kidding;You're kidding;Seriously?|Sério mesmo?
reagir|That makes sense;It makes sense;Makes sense|Faz sentido.
reagir|I'm sorry to hear that|Sinto muito por isso.
reagir|Good for you|Que bom para você!
reagir|That's too bad;What a shame|Que pena.
reagir|No wonder|Não é à toa.
reagir|I can't believe;I don't believe it|Não acredito nisso.
reagir|Of course|Claro.
reagir|Never mind|Deixa pra lá.
reagir|It doesn't matter|Não importa.
reagir|^I see$|Entendi.
reagir|Congratulations;Good job;Well done|Parabéns!
tempo|Let me see;Let me think|Deixa eu ver.
tempo|You know what I mean;If you know what I mean|Você entende o que eu quero dizer?
tempo|I mean|Quer dizer...
tempo|What do you mean?|O que você quer dizer?
tempo|How do you say|Como se diz...?
tempo|Can you repeat that;Could you repeat that;Can you say that again;Could you say that again;Say that again|Você pode repetir?
tempo|I don't get it;I didn't get that;I didn't catch that|Não entendi.
tempo|By the way|Aliás...
tempo|In other words|Em outras palavras...
tempo|To be honest;Honestly|Para ser sincero...
tempo|The thing is|A questão é que...
tempo|Kind of;Sort of;Kinda|Mais ou menos; meio que.
tempo|As far as I know|Que eu saiba...
tempo|I have no idea;No idea|Não faço ideia.
tempo|It depends;That depends|Depende.
pedir|Can I have;Could I have;Can I get;Could I get;I'll have|Eu queria... (ao pedir algo)
pedir|Can you help me;Could you help me;Can you give me a hand|Você pode me ajudar?
pedir|Would you like;Do you want some|Você gostaria de...?
pedir|Would you mind;Do you mind if|Você se importaria de...?
pedir|Excuse me|Com licença.
pedir|Thank you so much;Thanks a lot;Thanks for;Thank you for;I appreciate it|Muito obrigado.
pedir|You're welcome;No problem;Don't mention it|De nada.
pedir|Here you go;Here you are;Here it is;There you go|Aqui está.
pedir|Let me know|Me avise.
pedir|How much is;How much does|Quanto custa?
pedir|Do you need help;Need help;Do you need a hand;Need a hand;Can I help you;How can I help you;~give me a hand|Você precisa de ajuda?
opinar|I think so|Acho que sim.
opinar|I don't think so|Acho que não.
opinar|I agree|Eu concordo.
opinar|I disagree;I don't agree|Eu discordo.
opinar|You're right|Você tem razão.
opinar|In my opinion;If you ask me|Na minha opinião...
opinar|What do you think|O que você acha?
opinar|How about;What about|Que tal...?
opinar|I'd rather|Eu prefiro...
opinar|I guess|Acho que... (sem muita certeza)
opinar|I'm not sure;I'm not so sure|Não tenho certeza.
opinar|It's worth it;It's not worth it;Worth it|Vale a pena.
opinar|It's up to you;Up to you|Você decide.
opinar|Me too;So do I;So am I;I do too|Eu também.
opinar|Me neither;Neither do I;Me either;Neither am I|Eu também não.
opinar|I doubt it|Duvido.
opinar|Fair enough|Justo.
rotina|I feel like _|Estou com vontade de...
rotina|I'm on my way;On my way;On his way;On her way;On our way;On their way;On your way|Estou a caminho.
rotina|Right now|Agora mesmo.
rotina|A little bit;A bit|Um pouquinho.
rotina|~be used to;~get used to|Estou acostumado com...
rotina|As soon as possible|O mais rápido possível.
rotina|All day long;All day|O dia todo.
rotina|On time|Na hora marcada.
rotina|In time$;In time for;In time to|A tempo.
rotina|At the same time|Ao mesmo tempo.
rotina|Once in a while;From time to time;Every now and then|De vez em quando.
rotina|So far|Até agora.
rotina|=I can't wait;Can't wait to;Can't wait for|Mal posso esperar.
combina|~take a break|Fazer uma pausa
combina|~take a shower;~take a bath|Tomar banho
combina|~take a nap|Tirar um cochilo
combina|~take a look;~have a look|Dar uma olhada
rotina|Have fun;Had fun;Having fun|Divirta-se.
combina|~make a mistake;~make mistakes|Cometer um erro
rotina|I'm running late;Running late|Estou atrasado.
rotina|In a hurry|Com pressa.
rotina|Anything else|Mais alguma coisa?
informal|Gonna|Vou... (going to)
informal|Wanna|Quero... (want to)
informal|Gotta|Tenho que... (have got to)
informal|Ain't|Não é; não está (bem informal)
informal|Dunno;I don't know|Não sei.
informal|Lemme;Let me|Deixa eu...
informal|Y'all;You guys|Vocês; pessoal
informal|My bad|Foi mal.
informal|Come on|Ah, vai! Anda!
informal|What the hell;What the heck|Que diabos...?
informal|No big deal;Not a big deal|Não é nada demais.
informal|Whatever|Tanto faz.
informal|Hang out;Hanging out|Passar um tempo com alguém.
informal|For real|De verdade.
abrir|How was your day?;How was your _|Como foi seu dia?
abrir|Say hi to _|Mande um oi para...
abrir|Talk to you later;Talk to you soon|A gente se fala
reagir|=Lucky you|Que sorte a sua
reagir|You did it;You made it|Você conseguiu
reagir|I know what you mean;I know how you feel|Sei como é
reagir|Don't worry;No worries|Não se preocupe
reagir|Calm down;Relax|Calma
reagir|Good luck|Boa sorte
reagir|What happened?|O que aconteceu?
reagir|What's wrong?;What's the matter|O que foi?
reagir|Exactly;Absolutely;Definitely|Exatamente
tempo|Hold on;Hang on;Wait a second;Wait a minute;Just a second;Just a minute|Espera um pouco
tempo|Actually|Na verdade
tempo|Anyway|Enfim
tempo|Basically|Basicamente
tempo|For example;For instance|Por exemplo
tempo|Speaking of|Falando em...
tempo|Long story short|Resumindo
tempo|What I'm trying to say;What I mean is|O que eu quero dizer é
tempo|^You know$|Sabe?
pedir|Could you please;Can you please|Você pode, por favor...?
pedir|Is it okay if;Is it ok if|Tudo bem se...?
pedir|I'm looking for|Estou procurando
pedir|I need to ask you;Can I ask you|Posso te perguntar...?
opinar|It seems like;It looks like;It sounds like|Parece que
opinar|As long as|Desde que
opinar|I'd say|Eu diria
opinar|I totally agree;I couldn't agree more|Concordo totalmente
opinar|That's the point;That's not the point;My point is|Esse é o ponto
opinar|What's the point|Para quê? De que adianta?
opinar|I don't mind|Por mim, tudo bem
opinar|I don't care|Não ligo; tanto faz
rotina|At least|Pelo menos
rotina|At first|No começo
rotina|In the end|No fim
rotina|At the end of the day|No fim das contas
rotina|These days;Nowadays|Hoje em dia
rotina|The other day|Outro dia
rotina|Sooner or later|Mais cedo ou mais tarde
rotina|Just in case|Por via das dúvidas
rotina|On purpose|De propósito
rotina|By myself;By yourself;On my own;On your own|Sozinho
informal|What's going on?|O que está acontecendo?
informal|^I'm good$;I'm all set;I'm good, thanks|Estou bem, obrigado
informal|Got it;I got you|Entendi
informal|My place;Your place|Minha casa
informal|A bunch of;Tons of|Um monte de
informal|Freak out;Freaking out|Surtar
combina|~make a decision;~make a choice|Tomar uma decisão
combina|~make sense|Fazer sentido
combina|~make friends|Fazer amigos
combina|~make money|Ganhar dinheiro
combina|~make fun of|Zombar de
combina|~make a plan;~make plans|Fazer planos
combina|~make an effort|Se esforçar
combina|~do the dishes;~do the laundry;~do homework;~do my homework|Lavar a louça, a roupa; fazer a lição
combina|~do me a favor;~do _ a favor|Fazer um favor
combina|~do your best;~do my best|Dar o seu melhor
combina|~take care of|Cuidar de
combina|~take a picture;~take a photo;~take pictures|Tirar uma foto
combina|=~take your time|Sem pressa
combina|~take a seat|Sentar-se
combina|=~take place|Acontecer
combina|~take the bus;~take a taxi;~take the train;~take a cab|Pegar o ônibus, o táxi, o trem
combina|~have a good time;~have a great time|Se divertir
combina|~have breakfast;~have lunch;~have dinner|Tomar café, almoçar, jantar
combina|~have a problem;~have problems;~have trouble|Ter um problema
combina|~have a headache;~have a cold$;~have a fever;~catch a cold|Estar com dor de cabeça, resfriado, com febre
combina|~get home;~get to work|Chegar em casa, no trabalho
combina|~get a job|Conseguir um emprego
combina|~get married|Se casar
combina|~get ready|Se arrumar
combina|~get lost|Se perder
combina|~get in touch;~keep in touch;~stay in touch|Entrar em contato
combina|~pay attention|Prestar atenção
combina|~pay the bill;~pay bills|Pagar a conta
combina|~save money;~save time|Economizar
combina|~spend time;~spend money|Passar tempo, gastar dinheiro
combina|~waste time;~waste my time;~waste your time|Perder tempo
combina|~tell the truth;~tell me the truth;~tell a lie|Dizer a verdade
combina|~say hello;~say goodbye;~say sorry|Dizer oi, tchau, desculpa
combina|~ask a question;~ask questions;~ask you a question|Fazer uma pergunta
combina|~go shopping;~go swimming;~go running;~go fishing|Ir às compras, nadar, correr
combina|~go to bed;~go to sleep|Ir dormir
combina|~go for a walk;~go for a run|Dar uma volta
combina|~keep a secret|Guardar segredo
combina|~catch the bus;~catch a flight;~catch the train|Pegar o ônibus, o voo, o trem
combina|~change my mind;~change your mind|Mudar de ideia
combina|~break the law;~break a promise;~break the rules|Quebrar a lei, uma promessa, as regras
combina|~miss the bus;~miss the train;~miss the flight;~miss my flight|Perder o ônibus, o trem, o voo`;
