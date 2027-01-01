/* Pares que mudam pouco na escrita ou na tradução, mas mudam o sentido. Frases e explicações feitas para este site.
   Linha "#id|título" abre o grupo. Linha "= pergunta" abre um par. Cada lado: nome|sentido|padrões (separados por ;)|exemplo|tradução.
   Os padrões usam a escrita de js/analise/padroes.js. */
export const PARECIDAS_TXT = `#detalhe|Um detalhe muda o sentido
= Used to e be used to
used to + verbo|costumava, não faz mais|<!am/is/are/was/were/be/been/get/gets/got/getting/not used to @B;did =sj use to @B;did not use to|I used to live here.|Eu morava aqui.
be used to + -ing ou coisa|estar acostumado|am/is/are/was/were/be/been/get/gets/got/getting not? =adv? used to !@B;am/is/are/was/were/get/got/getting =adv? used to it/this/that/the/my|I'm used to living here.|Estou acostumado a morar aqui.
= Stop doing e stop to do
stop + -ing|parar de fazer|stop/stops/stopped/stopping @G|I stopped eating sugar.|Parei de comer açúcar.
stop to + verbo|parar o que fazia para fazer outra coisa|stop/stops/stopped/stopping to @B|We stopped to eat.|Paramos para comer.
= Remember doing e remember to do
remember + -ing|lembrar de algo que já fez|remember/remembers/remembered @G|I remember locking the door.|Lembro de ter trancado a porta.
remember to + verbo|não esquecer de fazer|remember/remembers/remembered to @B|Remember to lock the door.|Lembre de trancar a porta.
= Try to do e try doing
try to + verbo|se esforçar para conseguir|try/tries/tried/trying to @B|I tried to open the window.|Tentei abrir a janela.
try + -ing|experimentar para ver se resolve|try/tries/tried/trying @G|Try opening the window.|Experimente abrir a janela.
= On time e in time
on time|na hora marcada|on time|The bus came on time.|O ônibus chegou na hora.
in time|a tempo, antes que fosse tarde|<!of/back/that/this in time !and|We got there in time to help.|Chegamos a tempo de ajudar.
= A few e few
a few|alguns, o bastante|a few|I have a few friends here.|Tenho alguns amigos aqui.
few|poucos, quase nenhum|<!a/the/last/next/past/first few _|Few people know that.|Poucas pessoas sabem disso.
= A little e little
a little|um pouco, o bastante|a little !@S|We have a little time.|Temos um pouco de tempo.
little + sem "a"|pouco, quase nada|<!a/the/my/your/his/her/our/their/this/that/poor little time/money/hope/chance/help/interest/to;very/so/too little _|We have very little time.|Temos muito pouco tempo.
= Like e would like
like|gostar em geral|i/you/we/they not? =adv? like !to+=sj;do/does not? =sj =adv? like;he/she likes;do/does not like|I like coffee.|Eu gosto de café.
would like|querer, com educação|would =sj? =adv? like|I'd like a coffee.|Eu queria um café.
= What is he like e what does he look like
what is... like?|como é o jeito dele|what is/are/was/were _{1,3} like|What is your boss like?|Como é o seu chefe?
what does... look like?|como é a aparência dele|what do/does/did _{1,3} look like|What does your boss look like?|Como é a aparência do seu chefe?
= Been to e gone to
have been to|já foi e voltou|have/has =sj? =adv? =adv? been to|She has been to Canada.|Ela já foi ao Canadá.
have gone to|foi e ainda está lá|have/has =sj? =adv? =adv? gone to|She has gone to Canada.|Ela foi para o Canadá.
= Find e find out
find|achar uma coisa ou pessoa|find/finds/found/finding !out/it+out|I found my keys.|Achei minhas chaves.
find out|descobrir uma informação|find/finds/found/finding out;find/found it out|I found out the truth.|Descobri a verdade.
= Look for, look after e look at
look for|procurar|look/looks/looked/looking =adv? for|I'm looking for my phone.|Estou procurando meu celular.
look after|cuidar|look/looks/looked/looking after|Can you look after my dog?|Você pode cuidar do meu cachorro?
look at|olhar para|look/looks/looked/looking =adv? at|Look at this picture.|Olhe esta foto.
= I can e I can't
can|conseguir ou poder|can !not|I can hear you.|Eu consigo te ouvir.
can't|não conseguir ou não poder|can not|I can't hear you.|Não consigo te ouvir.
= Every day e everyday
every day|todo dia|every day|I study every day.|Estudo todo dia.
everyday|comum, do dia a dia|everyday|These are my everyday shoes.|Estes são meus sapatos do dia a dia.
#palavras|Palavras quase iguais
= Bored e boring
bored, tired, interested|como a pessoa se sente|bored/tired/interested/excited/surprised/confused/annoyed/scared/frustrated/disappointed/relaxed/shocked/embarrassed|I'm bored.|Estou entediado.
boring, tiring, interesting|como a coisa é|boring/tiring/interesting/exciting/surprising/confusing/annoying/scary/frustrating/disappointing/relaxing/shocking/embarrassing|This movie is boring.|Este filme é chato.
= Hard e hardly
hard|muito, com esforço; difícil|hard|He works hard.|Ele trabalha muito.
hardly|quase não, mal|hardly|He hardly works.|Ele quase não trabalha.
= Late e lately
late|tarde, atrasado|late|I woke up late.|Acordei tarde.
lately|ultimamente|lately|I haven't slept well lately.|Não tenho dormido bem ultimamente.
= Fun e funny
fun|divertido|fun|The party was fun.|A festa foi divertida.
funny|engraçado|funny/funnier/funniest|The joke was funny.|A piada foi engraçada.
= Quite e quiet
quite|bem, bastante|quite|It's quite cold today.|Está bem frio hoje.
quiet|quieto, silencioso|quiet/quieter|Please be quiet.|Por favor, faça silêncio.
= Then e than
then|então, depois|then|We ate and then went home.|Comemos e depois fomos para casa.
than|do que, em comparação|than|She is older than me.|Ela é mais velha que eu.
= Lose e loose
lose|perder|lose/loses/lost/losing|Don't lose your keys.|Não perca suas chaves.
loose|solto, largo|loose/looser|These pants are loose.|Esta calça está larga.
= Advice e advise
advice|conselho|advice|Can I give you some advice?|Posso te dar um conselho?
advise|aconselhar|advise/advises/advised/advising|My doctor advised me to rest.|Meu médico me aconselhou a descansar.
= Sometimes e sometime
sometimes|às vezes|sometimes|Sometimes I cook at home.|Às vezes eu cozinho em casa.
sometime|algum dia, sem data certa|sometime|Let's have lunch sometime.|Vamos almoçar qualquer dia.
= Besides e beside
besides|além disso, além de|besides|Besides, it's too late.|Além disso, está muito tarde.
beside|ao lado de|beside|Sit beside me.|Sente ao meu lado.
= Fell e felt
fell|caiu (de fall)|fell|I fell down the stairs.|Caí da escada.
felt|sentiu (de feel)|felt|I felt sick.|Me senti mal.
= Work e walk
work|trabalhar; funcionar|work/works/worked/working|I work downtown.|Eu trabalho no centro.
walk|andar, caminhar|walk/walks/walked/walking|I walk downtown.|Eu ando pelo centro.
= Live e leave
live|morar, viver|live/lives/lived/living|They live here.|Eles moram aqui.
leave|sair, deixar|leave/leaves/left/leaving|They leave at six.|Eles saem às seis.
= Want e won't
want|querer|want/wants/wanted/wanting|I want to go.|Eu quero ir.
won't|não vai (will not)|will not|I won't go.|Eu não vou.
= There e their
there|lá; existe|there|The car is there.|O carro está lá.
their|deles, delas|their|Their car is new.|O carro deles é novo.
#mesma|Mesma tradução, uso diferente
= Say e tell
say|dizer algo|say/says/said/saying|She said she was tired.|Ela disse que estava cansada.
tell|dizer para alguém; contar|tell/tells/told/telling|She told me she was tired.|Ela me disse que estava cansada.
= Make e do
make|fazer, criar ou produzir|make/makes/made/making|I made a cake.|Fiz um bolo.
do|fazer uma tarefa ou atividade|do/did/doing/done/does the/my/your/his/her/our/their/it/this/that/some/something/a/homework/well;doing/done|I did the dishes.|Lavei a louça.
= Speak e talk
speak|falar um idioma; falar mais formal|speak/speaks/spoke/spoken/speaking|Do you speak English?|Você fala inglês?
talk|conversar|talk/talks/talked/talking|We need to talk.|Precisamos conversar.
= See, look e watch
see|ver, perceber|see/sees/saw/seen/seeing|I saw your sister today.|Vi sua irmã hoje.
look|olhar de propósito|look/looks/looked/looking|Look at the sky.|Olhe para o céu.
watch|assistir, prestar atenção|watch/watches/watched/watching|We watched a movie.|Assistimos a um filme.
= Hear e listen
hear|ouvir, perceber o som|hear/hears/heard/hearing|I heard a noise.|Ouvi um barulho.
listen|escutar com atenção|listen/listens/listened/listening|Listen to this song.|Escute esta música.
= Lose e miss
lose|perder um objeto ou jogo|lose/loses/lost/losing|I lost my wallet.|Perdi minha carteira.
miss|perder o ônibus, a aula; sentir falta|miss/misses/missed/missing|I missed the bus.|Perdi o ônibus.
= Borrow e lend
borrow|pegar emprestado|borrow/borrows/borrowed/borrowing|Can I borrow your pen?|Pode me emprestar sua caneta?
lend|emprestar para alguém|lend/lends/lent/lending|Can you lend me your pen?|Você me empresta sua caneta?
= Bring e take
bring|trazer para cá|bring/brings/brought/bringing|Bring your jacket.|Traga sua jaqueta.
take|levar para lá; pegar|take/takes/took/taken/taking|Take your jacket.|Leve sua jaqueta.
= Job e work
job|emprego, serviço|job/jobs|I got a new job.|Consegui um emprego novo.
work|trabalho em geral; trabalhar|work/works/worked/working|I have a lot of work.|Tenho muito trabalho.
= Trip e travel
trip|viagem, o passeio|trip/trips|How was your trip?|Como foi sua viagem?
travel|viajar|travel/travels/traveled/traveling/travelled/travelling|I want to travel more.|Quero viajar mais.
= Good e well
good|bom: descreve coisa ou pessoa|good|Your English is good.|Seu inglês é bom.
well|bem: descreve a ação|<!^ well;^ well !,|You speak English well.|Você fala inglês bem.
= Much e many
much|muito: o que não se conta|much|I don't have much time.|Não tenho muito tempo.
many|muitos: o que se conta|many|I don't have many friends.|Não tenho muitos amigos.
= Very e too
very|muito|very|This bag is very heavy.|Esta mala é muito pesada.
too|demais, a ponto de atrapalhar|too _ !$;too much/many|This bag is too heavy to carry.|Esta mala é pesada demais para carregar.
= For e since
for + duração|por quanto tempo|for a/two/three/four/five/six/seven/eight/nine/ten/many/several/some/years/months/weeks/days/hours/twenty/thirty/almost/about/over _? year/years/month/months/week/weeks/day/days/hour/hours/minute/minutes/while/time;for years/months/weeks/days/hours/ages/a+long+time|I've lived here for two years.|Moro aqui há dois anos.
since + início|desde quando|since|I've lived here since March.|Moro aqui desde março.
= Already e yet
already|já|already|I've already eaten.|Eu já comi.
yet|ainda (negativa); já (pergunta)|yet|I haven't eaten yet.|Ainda não comi.
= Meet e know
meet|conhecer pela primeira vez; encontrar|meet/meets/met/meeting|I met her last year.|Conheci ela no ano passado.
know|já conhecer; saber|know/knows/knew/known|I know her well.|Conheço ela bem.
#falsos|Parecem português, mas enganam
= Actually e currently
actually|na verdade (não é "atualmente")|actually|Actually, I don't like it.|Na verdade, eu não gosto.
currently|atualmente|currently/nowadays;these days|I'm currently working from home.|Atualmente trabalho de casa.
= Pretend e intend
pretend|fingir (não é "pretender")|pretend/pretends/pretended/pretending|He pretended to sleep.|Ele fingiu que dormia.
intend, plan to|pretender|intend/intends/intended;plan/plans/planned/planning to/on|I plan to move next year.|Pretendo me mudar ano que vem.
= Push e pull
push|empurrar (não é "puxar")|push/pushes/pushed/pushing|Push the door.|Empurre a porta.
pull|puxar|pull/pulls/pulled/pulling|Pull the door.|Puxe a porta.
= Parents e relatives
parents|pais (não é "parentes")|parents|My parents live in Brazil.|Meus pais moram no Brasil.
relatives|parentes|relative/relatives|I have relatives in Boston.|Tenho parentes em Boston.
= Library e bookstore
library|biblioteca (não é "livraria")|library/libraries|I study at the library.|Estudo na biblioteca.
bookstore|livraria|bookstore/bookstores/bookshop|I bought it at the bookstore.|Comprei na livraria.
= Realize e achieve
realize|perceber (não é "realizar")|realize/realizes/realized/realizing/realise/realised|I realized I was wrong.|Percebi que estava errado.
achieve|realizar, alcançar|achieve/achieves/achieved/achieving;come/comes/came true|She achieved her dream.|Ela realizou o sonho dela.
= Attend e answer
attend|comparecer, frequentar (não é "atender")|attend/attends/attended/attending|I attended the meeting.|Fui à reunião.
answer|atender o telefone; responder|answer/answers/answered/answering|Can you answer the phone?|Você pode atender o telefone?
= Lunch e snack
lunch|almoço (não é "lanche")|lunch|Let's have lunch.|Vamos almoçar.
snack|lanche|snack/snacks|I need a snack.|Preciso de um lanche.
= Sensitive e sensible
sensitive|sensível|sensitive|I have sensitive skin.|Tenho pele sensível.
sensible|sensato (não é "sensível")|sensible|That's a sensible idea.|É uma ideia sensata.`;
