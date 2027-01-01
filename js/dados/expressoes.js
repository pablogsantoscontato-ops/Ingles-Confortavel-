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
abrir|^Take care$|Se cuida.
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
tempo|^I mean|Quer dizer...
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
rotina|~be used to%;~get used to%|Estou acostumado com...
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
informal|Dunno|Não sei.
informal|Lemme|Deixa eu...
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

/* Para ir além: também muito usadas, mas valem metade na nota. */
export const EXPRESSOES_EXTRA_TXT = `abrir|Good to see you;Nice to see you;Great to see you|Bom te ver
abrir|What have you been up to;What are you up to|O que você anda fazendo?
abrir|How was your weekend;How was your trip|Como foi o seu fim de semana?
abrir|It was nice meeting you;It was nice talking to you;Nice talking to you|Foi um prazer falar com você
abrir|Have a safe trip;Have a safe flight;Drive safe|Boa viagem
abrir|I'd better get going;I should go|É melhor eu ir
abrir|Make yourself at home|Fique à vontade
reagir|That's too much|Isso é demais
reagir|Good point;That's a good point|Bem lembrado
reagir|I'm so happy for you;I'm happy for you|Estou feliz por você
reagir|Thank God;Thank goodness|Graças a Deus
reagir|That's not fair;It's not fair|Isso não é justo
reagir|What a surprise;What a mess;What a day|Que surpresa; que bagunça; que dia
reagir|That sucks;This sucks|Que droga
reagir|I'm proud of you|Tenho orgulho de você
reagir|That's hilarious;That's so funny|Que engraçado
reagir|Oh my God;Oh my gosh|Meu Deus
reagir|You're welcome to|Fique à vontade para...
reagir|No kidding|Não brinca
reagir|It happens|Acontece
reagir|I get it;I got it|Eu entendo
tempo|What was I saying;Where was I|O que eu estava dizendo mesmo?
tempo|That reminds me|Isso me lembra
tempo|As I was saying;Like I said|Como eu dizia
tempo|How can I put this;How should I put this|Como eu posso dizer
tempo|It's on the tip of my tongue|Está na ponta da língua
tempo|Can you speak slower;Could you speak more slowly;Could you slow down|Pode falar mais devagar?
tempo|What does that mean;What does it mean;What does this mean|O que isso significa?
tempo|In fact;As a matter of fact|Na verdade; de fato
tempo|On the other hand|Por outro lado
tempo|After all|Afinal
tempo|The point is|A questão é
tempo|If I'm not mistaken|Se não me engano
tempo|Let me put it this way|Deixa eu dizer de outro jeito
tempo|Correct me if I'm wrong|Me corrija se eu estiver errado
pedir|Can you do me a favor|Me faz um favor
pedir|Is there any way;Is there a way|Tem algum jeito de...?
pedir|Can you show me;Could you show me|Pode me mostrar?
pedir|Can you tell me;Could you tell me|Pode me dizer...?
pedir|Help yourself|Sirva-se
pedir|It's on me;My treat|É por minha conta
pedir|After you|Você primeiro
pedir|Sorry to bother you|Desculpa incomodar
pedir|Sorry about that;I'm sorry about|Desculpa por isso
pedir|It's my fault;My fault|A culpa é minha
pedir|Would it be possible|Seria possível...?
pedir|I owe you one|Te devo uma
opinar|If I were you|Se eu fosse você
opinar|That's not the case|Não é o caso
opinar|I have mixed feelings|Estou dividido
opinar|As far as I'm concerned|No que me diz respeito
opinar|It's a waste of time;Waste of time|É perda de tempo
opinar|You have a point;You've got a point|Você tem certa razão
opinar|~be into _;~be not into _|Eu curto...
opinar|I'm a big fan of;Not a big fan of|Sou muito fã de...
opinar|It's not my thing;Not my thing|Não é a minha praia
opinar|I see what you mean;I see your point|Entendo o que você quer dizer
opinar|Maybe you're right|Talvez você tenha razão
opinar|There's no point in;There is no point|Não adianta
opinar|I can't stand%|Não suporto
rotina|I'm starving|Estou morrendo de fome
rotina|I'm exhausted;I'm worn out|Estou exausto
rotina|I'm broke|Estou sem dinheiro
rotina|I'm in the middle of|Estou no meio de
rotina|I'm busy;I've been busy|Estou ocupado
rotina|First of all|Antes de tudo
rotina|Right away|Agora mesmo, imediatamente
rotina|In advance|Com antecedência
rotina|By accident|Sem querer
rotina|By heart|De cor
rotina|In a row|Seguidos, um atrás do outro
rotina|Once again;One more time|Mais uma vez
rotina|Every other day|Dia sim, dia não
rotina|Day off;Days off|Dia de folga
rotina|Out of nowhere;Out of the blue|Do nada
rotina|For a while|Por um tempo
rotina|All of a sudden|De repente
rotina|Last minute;At the last minute|Última hora
rotina|On the phone|No telefone
rotina|Instead of|Em vez de
informal|It's all good;All good|Sem problema
informal|I'm down;I'm in$|Topo
informal|Give me a break|Dá um tempo
informal|It's killing me|Está me matando
informal|^Piece of cake;~be a piece of cake|Moleza
informal|You bet|Pode apostar
informal|Screw it;Forget it|Esquece
informal|Get out of here|Sai daqui; não brinca
informal|Knock it off;Cut it out|Para com isso
informal|I messed up;I screwed up|Eu vacilei
informal|Hit me up|Me chama
informal|I'm kidding;Just kidding|Estou brincando
informal|Are you sure|Tem certeza?
informal|Guess what|Adivinha
informal|What's the big deal|Qual é o problema?
informal|Good call|Boa ideia
informal|Gimme;Lemme see|Me dá
informal|Hell yeah;Hell no|Com certeza; de jeito nenhum
informal|Or something;Or whatever|Ou algo assim
informal|And stuff;Stuff like that|E coisas assim
combina|~have a fight;~have an argument|Brigar, discutir
combina|~have a party|Dar uma festa
combina|~have a chance|Ter uma chance
combina|~have an idea|Ter uma ideia
combina|~make a list|Fazer uma lista
combina|~make noise|Fazer barulho
combina|~make a difference|Fazer diferença
combina|~make a deal|Fechar um acordo
combina|~make a phone call;~make a call|Fazer uma ligação
combina|~make progress|Progredir
combina|~make a promise;~keep a promise|Fazer, cumprir uma promessa
combina|~make the bed|Arrumar a cama
combina|~make an appointment|Marcar uma consulta
combina|~do exercise;~do some exercise|Fazer exercício
combina|~do business|Fazer negócios
combina|~do research|Fazer uma pesquisa
combina|~take notes|Fazer anotações
combina|~take a class;~take classes|Fazer uma aula
combina|~take medicine;~take a pill|Tomar remédio
combina|~take a risk;~take a chance|Arriscar
combina|~take advantage of|Aproveitar; se aproveitar
combina|~take responsibility|Assumir a responsabilidade
combina|~get a haircut|Cortar o cabelo
combina|~get some rest;~get some sleep|Descansar
combina|~get in trouble;~get into trouble|Se meter em confusão
combina|~get sick|Ficar doente
combina|~get a ticket|Levar uma multa; comprar um ingresso
combina|~get in shape;~stay in shape|Entrar em forma
combina|~give a ride;~give me a ride;~get a ride|Dar carona
combina|~give advice;~give some advice|Dar conselho
combina|~run errands;~run an errand|Resolver coisas na rua
combina|~do the shopping;~go grocery shopping|Fazer compras
combina|~set the table|Pôr a mesa
combina|~set an alarm;~set the alarm|Colocar o despertador
combina|~pay cash;~pay by card|Pagar em dinheiro, no cartão
combina|~raise money|Arrecadar dinheiro
combina|~solve a problem;~fix a problem|Resolver um problema
combina|~fall in love|Se apaixonar
combina|~break up with|Terminar com
combina|~tell a joke;~tell a story|Contar uma piada, uma história
combina|~lose weight;~gain weight|Emagrecer, engordar
combina|~lose my temper;~lose my mind|Perder a paciência, a cabeça
combina|~learn a lesson|Aprender a lição
combina|~meet a deadline|Cumprir um prazo
combina|~cost a fortune|Custar uma fortuna
combina|~miss a call;~miss a class|Perder uma ligação, uma aula
combina|~brush my teeth|Escovar os dentes
combina|~get dressed|Se vestir
combina|~call in sick|Avisar que está doente e não vai
combina|heavy rain;heavy traffic|Chuva forte, trânsito pesado
combina|strong coffee;strong accent|Café forte, sotaque forte
combina|high school|Ensino médio
combina|best friend|Melhor amigo
combina|fast food;junk food|Comida rápida, besteira
abrir|I haven't seen you in ages;It's been a while;It's been ages|Faz tempo que não te vejo
abrir|I'll let you know|Eu te aviso
abrir|Say hello to|Manda um abraço para
reagir|Same here|Eu também, aqui é igual
reagir|Tell me about it|Nem me fale
reagir|Who cares|Quem se importa?
reagir|Don't worry about it|Não se preocupe com isso
pedir|Feel free to|Fique à vontade para
pedir|For here or to go|Para comer aqui ou para levar?
pedir|Can I get you anything;Can I get you something|Quer que eu traga algo para você?
opinar|I can't afford|Não tenho dinheiro para
opinar|~be sick of;~be tired of;~be fed up with|Estar cansado, de saco cheio de
opinar|~be not in the mood;~be in the mood|Estar sem vontade, estar com vontade
rotina|It's time to|Está na hora de
rotina|I need a break|Preciso de uma pausa
rotina|I have plans;~have plans|Já tenho compromisso
informal|None of your business;Mind your own business|Não é da sua conta
informal|Fingers crossed;~cross my fingers;~keep my fingers crossed|Dedos cruzados, tomara
informal|~slip my mind|Esquecer sem querer
tempo|Keep in mind;~keep that in mind|Lembre-se de que
tempo|~have to do with|Ter a ver com`;
